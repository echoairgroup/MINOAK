import { useEffect, useRef, useState } from 'react';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Download, FileText, LockKeyhole, Stamp } from 'lucide-react';

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [size, setSize] = useState(42);
  const [opacity, setOpacity] = useState(25);
  const [colour, setColour] = useState('#777777');
  const [position, setPosition] = useState<'center' | 'top' | 'bottom' | 'diagonal'>('diagonal');
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (output) URL.revokeObjectURL(output); }, [output]);

  async function applyWatermark() {
    if (!file) { setNotice('Choose a PDF first.'); return; }
    if (file.size > 100 * 1024 * 1024) { setNotice('PDF files are limited to 100 MB.'); return; }
    if (!text.trim()) { setNotice('Enter the watermark text first.'); return; }
    if (text.length > 80) { setNotice('Keep watermark text under 80 characters.'); return; }
    setBusy(true); setNotice(''); setOutput('');
    try {
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.HelveticaBold);
      const cleanText = text.replace(/[^\x20-\x7E]/gu, '?');
      const [red, green, blue] = [1, 3, 5].map((index) => Number.parseInt(colour.slice(index, index + 2), 16) / 255);
      for (const page of pdf.getPages()) {
        const { width, height } = page.getSize();
        const scale = Math.min(1, (width * 0.8) / Math.max(1, font.widthOfTextAtSize(cleanText, size)));
        const finalSize = size * scale;
        const textWidth = font.widthOfTextAtSize(cleanText, finalSize);
        const x = Math.max(18, (width - textWidth) / 2);
        const y = position === 'top' ? height - finalSize - 36 : position === 'bottom' ? 36 : (height - finalSize) / 2;
        page.drawText(cleanText, { x, y, size: finalSize, font, color: rgb(red, green, blue), opacity: opacity / 100, rotate: degrees(position === 'diagonal' ? -35 : 0) });
      }
      const bytes = await pdf.save();
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
      setOutput(url);
      setNotice('Watermark applied to ' + pdf.getPageCount() + ' pages. The original PDF is unchanged.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not add a watermark. The PDF may be damaged or password-protected.');
    } finally { setBusy(false); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Mark every page in one go.</h2><p>Add a text watermark to all pages of a PDF, with control over placement, size and opacity.</p></div><span className="tool-icon"><Stamp size={17}/></span></div>
    <div className="upload-zone"><FileText size={26}/><strong>{file?.name ?? 'Choose a PDF document'}</strong><span>One PDF · Up to 100 MB · Source remains unchanged</span><input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setOutput(''); setNotice(''); event.currentTarget.value = ''; }}/><button type="button" className="secondary-button" onClick={() => inputRef.current?.click()}>Browse PDF</button></div>
    <div className="form-group"><label className="field-label" htmlFor="watermark-text">Watermark text</label><input id="watermark-text" className="field" maxLength={80} value={text} onChange={(event) => setText(event.target.value)}/></div>
    <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="watermark-size">Font size · {size} pt</label><input id="watermark-size" type="range" min="12" max="96" value={size} onChange={(event) => setSize(Number(event.target.value))}/></div><div className="form-group"><label className="field-label" htmlFor="watermark-opacity">Opacity · {opacity}%</label><input id="watermark-opacity" type="range" min="5" max="80" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))}/></div></div>
    <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="watermark-colour">Watermark colour</label><input className="field" id="watermark-colour" type="color" value={colour} onChange={(event) => setColour(event.target.value)} style={{ height: 42, padding: 4 }}/></div><div className="form-group"><label className="field-label" htmlFor="watermark-position">Placement</label><select className="select" id="watermark-position" value={position} onChange={(event) => setPosition(event.target.value as typeof position)}><option value="diagonal">Diagonal centre</option><option value="center">Horizontal centre</option><option value="top">Top centre</option><option value="bottom">Bottom centre</option></select></div></div>
    <button className="primary-button" type="button" onClick={applyWatermark} disabled={busy || !file}><Stamp size={14}/>{busy ? 'Applying watermark…' : 'Create watermarked PDF'}</button>
    {output && <div className="result-panel"><div className="result-top"><strong>Your PDF is ready</strong><a className="secondary-button" href={output} download={file?.name.replace(/\.pdf$/iu, '') + '-watermarked.pdf'}><Download size={14}/> Download PDF</a></div></div>}
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note"><LockKeyhole size={14}/> PDF pages are modified locally in your browser. The watermark uses a standard PDF font; unsupported characters are replaced in the watermark, not in the original document.</p>
  </div>;
}
