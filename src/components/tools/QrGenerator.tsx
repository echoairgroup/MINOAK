import { useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, QrCode, RefreshCw } from 'lucide-react';

export default function QrGenerator() {
  const [value, setValue] = useState('');
  const [label, setLabel] = useState('');
  const [foreground, setForeground] = useState('#252a26');
  const [background, setBackground] = useState('#ffffff');
  const [size, setSize] = useState(320);
  const [dataUrl, setDataUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  function relativeLuminance(hex: string) {
    const channels = hex.match(/[0-9a-f]{2}/gi)?.map((part) => parseInt(part, 16) / 255) ?? [0, 0, 0];
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  const contrast = (() => { const a = relativeLuminance(foreground); const b = relativeLuminance(background); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); })();
  const downloadName = `${(label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'minoak-qr-code')}.png`;

  async function generate() {
    if (!value.trim()) { setMessage('Enter a website address or some text first.'); return; }
    if (value.length > 2000) { setMessage('Keep the QR content under 2,000 characters.'); return; }
    if (contrast < 3) { setMessage('Choose foreground and background colours with at least 3:1 contrast for more reliable scanning.'); return; }
    setBusy(true); setMessage('');
    try {
      const output = await QRCode.toDataURL(value.trim(), { width: size, margin: 2, errorCorrectionLevel: 'H', color: { dark: foreground, light: background } });
      setDataUrl(output);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The QR code could not be created.'); }
    finally { setBusy(false); }
  }
  async function copyContent() {
    try { await navigator.clipboard.writeText(value); setMessage('Content copied to clipboard.'); }
    catch { setMessage('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Make a code worth scanning.</h2><p>Create a QR code for a link, a short note or contact information.</p></div><span className="tool-icon"><QrCode size={17}/></span></div>
    <div className="tool-two-col">
      <div>
        <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="qr-content">Content</label><textarea className="textarea" id="qr-content" value={value} onChange={(e) => { setValue(e.target.value); setDataUrl(''); setMessage(''); }} placeholder="https://your-site.com or a short message…" style={{ minHeight: 112 }}/></div>
        <div className="form-group"><label className="field-label" htmlFor="qr-label">Internal name (optional)</label><input className="field" id="qr-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Studio website"/></div>
        <div className="form-row">
          <div className="form-group"><label className="field-label" htmlFor="qr-foreground">Code colour</label><input className="field" id="qr-foreground" type="color" value={foreground} onChange={(e) => { setForeground(e.target.value); setDataUrl(''); setMessage(''); }} style={{ height: 41, padding: 4 }}/></div>
          <div className="form-group"><label className="field-label" htmlFor="qr-background">Background</label><input className="field" id="qr-background" type="color" value={background} onChange={(e) => { setBackground(e.target.value); setDataUrl(''); setMessage(''); }} style={{ height: 41, padding: 4 }}/></div>
        </div>
        <div className="form-group"><label className="field-label" htmlFor="qr-size">Download size</label><select className="select" id="qr-size" value={size} onChange={(e) => { setSize(Number(e.target.value)); setDataUrl(''); setMessage(''); }}><option value={256}>256 × 256 px</option><option value={320}>320 × 320 px</option><option value={512}>512 × 512 px</option><option value={1024}>1024 × 1024 px</option></select></div>
        <button className="primary-button" onClick={generate} disabled={busy || !value.trim()}>{busy ? <RefreshCw size={14} className="spin"/> : <QrCode size={14}/>} {busy ? 'Creating…' : 'Update QR code'}</button>
      </div>
      <div>
        <div className="qr-preview">{dataUrl ? <img src={dataUrl} alt={`QR code for ${label || value}`} /> : <span style={{ fontSize: 11, color: 'var(--muted)' }}>Your QR code will appear here after you create it.</span>}</div>
        {dataUrl && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}><a className="secondary-button" href={dataUrl} download={downloadName}><Download size={14}/> Download PNG</a><button className="quiet-button" onClick={copyContent}><Copy size={13}/> Copy content</button></div>}
      </div>
    </div>
    {message && <p className="status-message" role="status">{message}</p>}
    {value.trim() && dataUrl && <p className="status-message">Changes to the content or colours are applied when you select Update QR code.</p>}
  </div>;
}
