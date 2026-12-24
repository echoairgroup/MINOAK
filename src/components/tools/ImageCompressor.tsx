import { useEffect, useRef, useState } from 'react';
import { Download, FileImage, ImagePlus, RefreshCw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { getImageOutputDimensions, IMAGE_LIMITS } from '../../lib/tool-logic';

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';
type Processed = { file: File; url: string; size: number; width: number; height: number; error?: string };
const formatLabel: Record<OutputFormat, string> = { 'image/webp': 'WebP', 'image/jpeg': 'JPEG', 'image/png': 'PNG' };
const outputExt: Record<OutputFormat, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

export default function ImageCompressor() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [maxWidth, setMaxWidth] = useState('');
  const [maxHeight, setMaxHeight] = useState('');
  const [results, setResults] = useState<Processed[]>([]);
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState('');
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultUrls = useRef<string[]>([]);

  useEffect(() => () => resultUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  function clearResults() {
    resultUrls.current.forEach((url) => URL.revokeObjectURL(url));
    resultUrls.current = [];
    setResults([]);
  }

  function addFiles(list: FileList | File[]) {
    const incoming = Array.from(list);
    const valid: File[] = [];
    const errors: string[] = [];
    for (const file of incoming) {
      if (!file.type.startsWith('image/')) errors.push(file.name + ' is not an image.');
      else if (file.size > IMAGE_LIMITS.maxInputBytes) errors.push(file.name + ' exceeds the 30 MB limit.');
      else if (files.some((current) => current.name === file.name && current.size === file.size && current.lastModified === file.lastModified) || valid.some((current) => current.name === file.name && current.size === file.size && current.lastModified === file.lastModified)) continue;
      else valid.push(file);
    }
    if (files.length + valid.length > 20) {
      setMessage('Choose up to 20 images in one batch.');
      return;
    }
    if (!valid.length && errors.length) {
      setMessage(errors.join(' '));
      return;
    }
    setFiles((current) => [...current, ...valid]);
    clearResults();
    setMessage(errors.length ? errors.join(' ') : valid.length + ' image' + (valid.length === 1 ? '' : 's') + ' added to the batch.');
  }

  async function processAll() {
    if (!files.length || working) return;
    setWorking(true);
    setMessage('');
    clearResults();
    const completed: Processed[] = [];
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      setProgress('Processing ' + (index + 1) + ' of ' + files.length + ' · ' + file.name);
      let sourceUrl = '';
      try {
        sourceUrl = URL.createObjectURL(file);
        const image = new Image();
        image.src = sourceUrl;
        await image.decode();
        const dimensions = getImageOutputDimensions(image.naturalWidth, image.naturalHeight, maxWidth, maxHeight);
        const canvas = document.createElement('canvas');
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Image canvas unavailable.');
        if (format === 'image/jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Export failed.')), format, quality / 100));
        if (blob.type !== format) throw new Error('This browser cannot export ' + formatLabel[format] + '.');
        const url = URL.createObjectURL(blob);
        resultUrls.current.push(url);
        completed.push({ file, url, size: blob.size, width: dimensions.width, height: dimensions.height });
      } catch (error) {
        completed.push({ file, url: '', size: 0, width: 0, height: 0, error: error instanceof Error ? error.message : 'Could not process this image.' });
      } finally {
        if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      }
    }
    setResults(completed);
    setProgress('');
    setWorking(false);
    const successes = completed.filter((item) => !item.error).length;
    setMessage(successes + ' of ' + files.length + ' images processed successfully.');
  }

  function changeSettings(update: () => void) {
    update();
    clearResults();
    setMessage('');
  }

  return <div>
    <div className="workspace-title"><div><h2>Make image files lighter, together.</h2><p>Drop a batch of images, apply one set of settings and export each result separately.</p></div><span className="tool-icon"><FileImage size={17}/></span></div>
    <div className={'upload-zone ' + (dragging ? 'dragging' : '')} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); }}>
      <ImagePlus size={27}/><strong>Drop images here, or browse files</strong><span>Up to 20 images · 30 MB each · JPEG, PNG, WebP and other browser-readable formats</span>
      <input ref={inputRef} type="file" accept="image/*" multiple onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = ''; }}/>
      <button className="secondary-button" type="button" onClick={() => inputRef.current?.click()} disabled={working}>Choose images</button>
    </div>
    {files.length > 0 && <div className="result-panel">
      <div className="result-top"><strong>{files.length} images in batch</strong><button type="button" className="quiet-button" disabled={working} onClick={() => { setFiles([]); clearResults(); setMessage('Batch cleared.'); }}><Trash2 size={13}/> Clear batch</button></div>
      <div className="image-batch-list">{files.map((file, index) => <div key={file.name + file.size + file.lastModified} className="image-batch-row"><span>{String(index + 1).padStart(2, '0')}</span><strong>{file.name}</strong><small>{formatBytes(file.size)}</small></div>)}</div>
    </div>}
    {files.length > 0 && <>
      <div className="form-row">
        <div className="form-group"><label className="field-label" htmlFor="output-format">Output format</label><select className="select" id="output-format" value={format} disabled={working} onChange={(event) => changeSettings(() => setFormat(event.target.value as OutputFormat))}><option value="image/webp">WebP · usually smallest</option><option value="image/jpeg">JPEG · photographs</option><option value="image/png">PNG · transparency</option></select></div>
        <div className="form-group"><label className="field-label" htmlFor="quality">Quality</label><div className="range-line"><span>Smaller file</span><strong>{quality}%</strong></div><input id="quality" type="range" min="30" max="100" value={quality} disabled={working || format === 'image/png'} onChange={(event) => changeSettings(() => setQuality(Number(event.target.value)))}/></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="field-label" htmlFor="max-width">Max width (optional)</label><input id="max-width" className="field" type="number" min="1" max={IMAGE_LIMITS.maxDimensionInput} value={maxWidth} placeholder="Keep original" disabled={working} onChange={(event) => changeSettings(() => setMaxWidth(event.target.value))}/></div>
        <div className="form-group"><label className="field-label" htmlFor="max-height">Max height (optional)</label><input id="max-height" className="field" type="number" min="1" max={IMAGE_LIMITS.maxDimensionInput} value={maxHeight} placeholder="Keep original" disabled={working} onChange={(event) => changeSettings(() => setMaxHeight(event.target.value))}/></div>
      </div>
      <button className="primary-button" type="button" onClick={processAll} disabled={working}>{working ? <RefreshCw size={14} className="spin"/> : <SlidersHorizontal size={14}/>} {working ? 'Processing batch…' : 'Process ' + files.length + (files.length === 1 ? ' image' : ' images')}</button>
      {progress && <p className="status-message" role="status">{progress}</p>}
    </>}
    {results.length > 0 && <div className="result-panel">
      <strong>Batch results</strong>
      {results.map((result) => <div className="image-result-row" key={result.file.name + result.file.lastModified}>
        <div style={{ minWidth: 0, flex: 1 }}><strong>{result.file.name}</strong>{result.error ? <p className="status-message error">{result.error}</p> : <p className="status-message">{result.width} × {result.height} px · {formatBytes(result.file.size)} → {formatBytes(result.size)} · {result.size <= result.file.size ? Math.round((1 - result.size / result.file.size) * 100) + '% smaller' : 'larger output'}</p>}</div>
        {result.url && <a className="secondary-button" href={result.url} download={result.file.name.replace(/\.[^.]+$/, '') + '-minoak.' + outputExt[format]}><Download size={14}/> {formatLabel[format]}</a>}
      </div>)}
    </div>}
    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}>All selected images are processed sequentially in this browser. Files are not uploaded or stored on a MINOAK server.</p>
  </div>;
}
