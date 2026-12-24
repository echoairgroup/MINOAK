import { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Sparkles } from 'lucide-react';

type IconResult = { size: number; url: string };

function roundedPath(context: CanvasRenderingContext2D, size: number, radius: number) {
  context.beginPath();
  context.moveTo(radius, 0);
  context.arcTo(size, 0, size, size, radius);
  context.arcTo(size, size, 0, size, radius);
  context.arcTo(0, size, 0, 0, radius);
  context.arcTo(0, 0, size, 0, radius);
  context.closePath();
}

async function blobFromCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('The icon image could not be exported.')), 'image/png'));
}

async function makeIco(blobs: Blob[]): Promise<Blob> {
  const buffers = await Promise.all(blobs.map((blob) => blob.arrayBuffer()));
  const header = new Uint8Array(6 + blobs.length * 16);
  const view = new DataView(header.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, blobs.length, true);
  let offset = header.length;
  blobs.forEach((blob, index) => {
    const entry = 6 + index * 16;
    const size = index === 0 ? 16 : 32;
    header[entry] = size;
    header[entry + 1] = size;
    header[entry + 2] = 0;
    header[entry + 3] = 0;
    view.setUint16(entry + 4, 1, true);
    view.setUint16(entry + 6, 32, true);
    view.setUint32(entry + 8, buffers[index].byteLength, true);
    view.setUint32(entry + 12, offset, true);
    offset += buffers[index].byteLength;
  });
  return new Blob([header, ...buffers], { type: 'image/x-icon' });
}

export default function FaviconGenerator() {
  const [text, setText] = useState('M');
  const [background, setBackground] = useState('#252A26');
  const [foreground, setForeground] = useState('#F5F4EF');
  const [shape, setShape] = useState<'square' | 'rounded' | 'circle'>('rounded');
  const [source, setSource] = useState<File | null>(null);
  const [results, setResults] = useState<IconResult[]>([]);
  const [icoUrl, setIcoUrl] = useState('');
  const [svgUrl, setSvgUrl] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    results.forEach((item) => URL.revokeObjectURL(item.url));
    if (icoUrl) URL.revokeObjectURL(icoUrl);
    if (svgUrl) URL.revokeObjectURL(svgUrl);
  }, [results, icoUrl, svgUrl]);

  async function generate() {
    if (!source && !text.trim()) {
      setMessage('Enter one or two characters, or choose an image.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const sourceImage = source ? new Image() : null;
      let sourceUrl = '';
      if (source && sourceImage) {
        sourceUrl = URL.createObjectURL(source);
        sourceImage.src = sourceUrl;
        await sourceImage.decode();
      }

      const next: IconResult[] = [];
      const pngBlobs: Blob[] = [];
      for (const size of [16, 32, 48, 180, 192, 512]) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Your browser could not start the icon generator.');
        context.clearRect(0, 0, size, size);
        if (shape === 'circle') {
          context.beginPath();
          context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          context.clip();
        } else if (shape === 'rounded') {
          roundedPath(context, size, size * 0.22);
          context.clip();
        }
        context.fillStyle = background;
        context.fillRect(0, 0, size, size);
        if (sourceImage) {
          const scale = Math.min(size * 0.78 / sourceImage.naturalWidth, size * 0.78 / sourceImage.naturalHeight);
          const width = sourceImage.naturalWidth * scale;
          const height = sourceImage.naturalHeight * scale;
          context.drawImage(sourceImage, (size - width) / 2, (size - height) / 2, width, height);
        } else {
          context.fillStyle = foreground;
          context.textAlign = 'center';
          context.textBaseline = 'middle';
          context.font = '700 ' + Math.floor(size * 0.58) + 'px Arial, sans-serif';
          context.fillText(text.trim().slice(0, 2).toUpperCase(), size / 2, size * 0.53, size * 0.82);
        }
        const blob = await blobFromCanvas(canvas);
        pngBlobs.push(blob);
        next.push({ size, url: URL.createObjectURL(blob) });
      }
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      const ico = await makeIco(pngBlobs.slice(0, 2));
      const svgMarkup = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="' + (shape === 'circle' ? '256' : shape === 'rounded' ? '96' : '0') + '" fill="' + background + '"/>' + (source ? '<image href="data:image/png;base64,' + (await blobFromCanvas(await (async () => { const canvas = document.createElement('canvas'); canvas.width=512; canvas.height=512; const c=canvas.getContext("2d"); if (c && sourceImage) { const scale=Math.min(400/sourceImage.naturalWidth,400/sourceImage.naturalHeight); const w=sourceImage.naturalWidth*scale; const h=sourceImage.naturalHeight*scale; c.drawImage(sourceImage,(512-w)/2,(512-h)/2,w,h); } return canvas; })()).arrayBuffer()).toString() + '" x="56" y="56" width="400" height="400"/>' : '<text x="256" y="292" text-anchor="middle" font-family="Arial,sans-serif" font-size="300" font-weight="700" fill="' + foreground + '">' + text.trim().slice(0, 2).replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</text>') + '</svg>';
      setResults(next);
      setIcoUrl(URL.createObjectURL(ico));
      setSvgUrl(URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml' })));
      setMessage('Favicon files generated. Use the sizes your website needs.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The favicon could not be generated.');
    } finally {
      setBusy(false);
    }
  }

  return <div>
    <div className="workspace-title"><div><h2>Give the browser tab a proper mark.</h2><p>Create favicon and app-icon sizes from initials or an existing image.</p></div><span className="tool-icon"><Sparkles size={17}/></span></div>
    <div className="tool-two-col">
      <div>
        <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="favicon-text">Initials or short mark</label><input id="favicon-text" className="field" maxLength={2} value={text} onChange={(event) => { setText(event.target.value); if (source) setSource(null); }}/></div>
        <div className="form-group"><label className="field-label" htmlFor="favicon-source">Or upload an image</label><input ref={inputRef} id="favicon-source" className="field" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(event) => { const next = event.target.files?.[0] ?? null; setSource(next); setResults([]); }}/></div>
        <div className="form-row">
          <div className="form-group"><label className="field-label" htmlFor="favicon-background">Background</label><input id="favicon-background" className="field" type="color" value={background} onChange={(event) => setBackground(event.target.value)} style={{ height: 42, padding: 4 }}/></div>
          <div className="form-group"><label className="field-label" htmlFor="favicon-foreground">Text colour</label><input id="favicon-foreground" className="field" type="color" value={foreground} onChange={(event) => setForeground(event.target.value)} style={{ height: 42, padding: 4 }}/></div>
        </div>
        <div className="form-group"><label className="field-label" htmlFor="favicon-shape">Shape</label><select className="select" id="favicon-shape" value={shape} onChange={(event) => setShape(event.target.value as typeof shape)}><option value="square">Square</option><option value="rounded">Rounded square</option><option value="circle">Circle</option></select></div>
        <button className="primary-button" type="button" disabled={busy} onClick={generate}>{busy ? 'Generating…' : 'Generate favicon set'}</button>
      </div>
      <div className="favicon-sample" style={{ background: background, color: foreground, borderRadius: shape === 'circle' ? '50%' : shape === 'rounded' ? '22%' : 0 }}><span>{source ? 'IMAGE' : text.trim().slice(0, 2).toUpperCase()}</span></div>
    </div>
    {results.length > 0 && <div className="result-panel"><div className="result-top"><strong>Generated sizes</strong><a className="secondary-button" href={icoUrl} download="favicon.ico"><Download size={14}/> favicon.ico</a></div><div className="favicon-results">{results.map((result) => <div key={result.size}><img src={result.url} alt={'Favicon at ' + result.size + ' pixels'}/><span>{result.size}px</span><a href={result.url} download={'icon-' + result.size + '.png'}>Download</a></div>)}</div><div style={{ marginTop: 12 }}><a className="secondary-button" href={svgUrl} download="favicon.svg"><Download size={14}/> Download SVG</a></div></div>}
    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}><ImagePlus size={14}/> Uploaded artwork is processed locally and is not stored by MINOAK.</p>
  </div>;
}
