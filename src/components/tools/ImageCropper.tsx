import { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Crop, RefreshCw } from 'lucide-react';
import { IMAGE_LIMITS } from '../../lib/tool-logic';

type CropState = { x: string; y: string; width: string; height: string };

export default function ImageCropper() {
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<CropState>({ x: '0', y: '0', width: '100', height: '100' });
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
  useEffect(() => () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  async function selectImage(next?: File) {
    if (!next) return;
    if (!next.type.startsWith('image/')) {
      setMessage('Choose a browser-readable image file.');
      return;
    }
    if (next.size > IMAGE_LIMITS.maxInputBytes) {
      setMessage('Choose an image smaller than 30 MB.');
      return;
    }
    const url = URL.createObjectURL(next);
    const image = new Image();
    image.onload = () => {
      setFile(next);
      setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
      setCrop({ x: '0', y: '0', width: '100', height: '100' });
      setPreviewUrl(url);
      setResultUrl('');
      setMessage('Image ready. Set the crop area as percentages of the original.');
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setMessage('This image could not be opened.');
    };
    image.src = url;
  }

  function updateCrop(key: keyof CropState, value: string) {
    setCrop((current) => ({ ...current, [key]: value }));
    setResultUrl('');
    setMessage('');
  }

  function preset(value: string) {
    if (!dimensions) return;
    let width = 100;
    let height = 100;
    const sourceRatio = dimensions.width / dimensions.height;
    const targetRatio = value === 'square' ? 1 : value === 'landscape' ? 16 / 9 : value === 'portrait' ? 3 / 4 : sourceRatio;
    if (sourceRatio > targetRatio) width = Math.min(100, 100 * targetRatio / sourceRatio);
    else height = Math.min(100, 100 * sourceRatio / targetRatio);
    setCrop({ x: String((100 - width) / 2), y: String((100 - height) / 2), width: String(width), height: String(height) });
    setResultUrl('');
    setMessage('Crop preset applied.');
  }

  async function createCrop() {
    if (!file || !dimensions || busy) return;
    const values = [crop.x, crop.y, crop.width, crop.height].map(Number);
    const [x, y, width, height] = values;
    if (values.some((value) => !Number.isFinite(value)) || x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 100.0001 || y + height > 100.0001) {
      setMessage('Use percentages between 0 and 100. The crop must stay inside the image.');
      return;
    }
    const sx = Math.round(dimensions.width * x / 100);
    const sy = Math.round(dimensions.height * y / 100);
    const sw = Math.max(1, Math.round(dimensions.width * width / 100));
    const sh = Math.max(1, Math.round(dimensions.height * height / 100));
    if (sw * sh > IMAGE_LIMITS.maxOutputPixels) {
      setMessage('This crop is too large for one browser canvas. Reduce the crop area first.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const image = new Image();
      image.src = previewUrl;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not start the crop tool.');
      context.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('The cropped image could not be exported.')), 'image/png'));
      setResultUrl(URL.createObjectURL(blob));
      setMessage('Crop created: ' + sw + ' × ' + sh + ' pixels.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not crop this image.');
    } finally {
      setBusy(false);
    }
  }

  return <div>
    <div className="workspace-title"><div><h2>Keep the part that matters.</h2><p>Crop an image by entering an exact area or using a common aspect-ratio preset.</p></div><span className="tool-icon"><Crop size={17}/></span></div>
    {!file ? <div className="upload-zone"><ImagePlus size={27}/><strong>Choose an image to crop</strong><span>JPEG, PNG, WebP and other browser-readable images · Up to 30 MB</span><input ref={inputRef} type="file" accept="image/*" onChange={(event) => { selectImage(event.target.files?.[0]); event.currentTarget.value = ''; }}/><button type="button" className="secondary-button" onClick={() => inputRef.current?.click()}>Browse image</button></div> : <>
      <div className="result-panel" style={{ marginTop: 0 }}>
        <div className="result-top"><strong>{file.name}</strong><button className="quiet-button" type="button" onClick={() => { setFile(null); setDimensions(null); setPreviewUrl(''); setResultUrl(''); setMessage(''); }}>Choose another</button></div>
        {dimensions && <p className="status-message">Original dimensions: {dimensions.width} × {dimensions.height} px.</p>}
        <img src={previewUrl} alt="Image selected for cropping" style={{ display: 'block', maxWidth: '100%', maxHeight: 300, objectFit: 'contain', margin: '14px auto 0' }}/>
      </div>
      <div className="form-group">
        <span className="field-label">Crop preset</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          <button type="button" className="secondary-button" onClick={() => preset('free')}>Original ratio</button>
          <button type="button" className="secondary-button" onClick={() => preset('square')}>Square 1:1</button>
          <button type="button" className="secondary-button" onClick={() => preset('landscape')}>Landscape 16:9</button>
          <button type="button" className="secondary-button" onClick={() => preset('portrait')}>Portrait 3:4</button>
        </div>
      </div>
      <div className="form-row">
        {(['x', 'y', 'width', 'height'] as const).map((key) => <div className="form-group" key={key}><label className="field-label" htmlFor={'crop-' + key}>{key === 'x' ? 'Left (X)' : key === 'y' ? 'Top (Y)' : key === 'width' ? 'Width' : 'Height'} · %</label><input id={'crop-' + key} className="field" type="number" min="0" max="100" step="0.1" value={crop[key]} onChange={(event) => updateCrop(key, event.target.value)}/></div>)}
      </div>
      <button className="primary-button" type="button" onClick={createCrop} disabled={busy}><Crop size={14}/>{busy ? 'Cropping…' : 'Create crop'}</button>
      {resultUrl && <div className="result-panel"><div className="result-top"><strong>Crop preview</strong><a className="secondary-button" href={resultUrl} download={file.name.replace(/\.[^.]+$/, '') + '-crop.png'}><Download size={14}/> Download PNG</a></div><img className="result-image" src={resultUrl} alt="Cropped image preview"/></div>}
    </>}
    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}><Crop size={14}/> Cropping runs in this browser. Your image is never sent to a MINOAK server.</p>
  </div>;
}
