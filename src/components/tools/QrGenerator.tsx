import { useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, QrCode, RefreshCw } from 'lucide-react';
import { getContrastRatio, QR_LIMITS, validateQrRequest } from '../../lib/tool-logic';

type Notice = { text: string; tone: 'error' | 'success' };

export default function QrGenerator() {
  const [value, setValue] = useState('');
  const [label, setLabel] = useState('');
  const [foreground, setForeground] = useState('#252a26');
  const [background, setBackground] = useState('#ffffff');
  const [size, setSize] = useState(320);
  const [dataUrl, setDataUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const generationVersion = useRef(0);

  const contrast = getContrastRatio(foreground, background);
  const downloadName = `${label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'minoak-qr-code'}.png`;

  function invalidatePreview() {
    generationVersion.current += 1;
    setDataUrl('');
    setBusy(false);
    setNotice(null);
  }

  async function generate() {
    const validationMessage = validateQrRequest(value, foreground, background);
    if (validationMessage) {
      setNotice({ text: validationMessage, tone: 'error' });
      return;
    }

    const requestVersion = ++generationVersion.current;
    const content = value.trim();
    const codeColour = foreground;
    const backgroundColour = background;
    const outputSize = size;

    setBusy(true);
    setNotice(null);

    try {
      const output = await QRCode.toDataURL(content, {
        width: outputSize,
        margin: QR_LIMITS.quietZoneModules,
        errorCorrectionLevel: 'H',
        color: { dark: codeColour, light: backgroundColour },
      });

      if (requestVersion === generationVersion.current) {
        setDataUrl(output);
        setNotice({ text: 'Your QR code is ready. Scan the downloaded image before sharing or printing it.', tone: 'success' });
      }
    } catch {
      if (requestVersion === generationVersion.current) {
        setNotice({ text: 'The QR code could not be created. Try shortening the content or choosing another size.', tone: 'error' });
      }
    } finally {
      if (requestVersion === generationVersion.current) setBusy(false);
    }
  }

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(value.trim());
      setNotice({ text: 'QR content copied to clipboard.', tone: 'success' });
    } catch {
      setNotice({ text: 'Clipboard access is unavailable in this browser.', tone: 'error' });
    }
  }

  return <div>
    <div className="workspace-title">
      <div>
        <h2>Make a code worth scanning.</h2>
        <p>Create a QR code for a link, a short note or contact information.</p>
      </div>
      <span className="tool-icon"><QrCode size={17}/></span>
    </div>

    <div className="tool-two-col">
      <div>
        <div className="form-group" style={{ marginTop: 0 }}>
          <label className="field-label" htmlFor="qr-content">Content</label>
          <textarea
            className="textarea"
            id="qr-content"
            value={value}
            maxLength={QR_LIMITS.maxCharacters}
            onChange={(event) => {
              setValue(event.target.value);
              invalidatePreview();
            }}
            placeholder="https://your-site.com or a short message…"
            style={{ minHeight: 112 }}
          />
          <div className="range-line" style={{ marginTop: 7 }}>
            <span>Content length</span>
            <strong>{value.length}/{QR_LIMITS.maxCharacters}</strong>
          </div>
        </div>

        <div className="form-group">
          <label className="field-label" htmlFor="qr-label">Internal name (optional)</label>
          <input
            className="field"
            id="qr-label"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="e.g. Studio website"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="field-label" htmlFor="qr-foreground">Code colour</label>
            <input
              className="field"
              id="qr-foreground"
              type="color"
              value={foreground}
              onChange={(event) => {
                setForeground(event.target.value);
                invalidatePreview();
              }}
              style={{ height: 41, padding: 4 }}
            />
          </div>
          <div className="form-group">
            <label className="field-label" htmlFor="qr-background">Background</label>
            <input
              className="field"
              id="qr-background"
              type="color"
              value={background}
              onChange={(event) => {
                setBackground(event.target.value);
                invalidatePreview();
              }}
              style={{ height: 41, padding: 4 }}
            />
          </div>
        </div>

        <p className="status-message">
          Colour contrast: {contrast.toFixed(1)}:1 · At least {QR_LIMITS.minimumContrastRatio}:1 is recommended here.
        </p>

        <div className="form-group">
          <label className="field-label" htmlFor="qr-size">Download size</label>
          <select
            className="select"
            id="qr-size"
            value={size}
            onChange={(event) => {
              setSize(Number(event.target.value));
              invalidatePreview();
            }}
          >
            <option value={256}>256 × 256 px</option>
            <option value={320}>320 × 320 px</option>
            <option value={512}>512 × 512 px</option>
            <option value={1024}>1024 × 1024 px</option>
          </select>
        </div>

        <button className="primary-button" onClick={generate} disabled={busy || !value.trim()}>
          {busy ? <RefreshCw size={14} className="spin"/> : <QrCode size={14}/>}
          {busy ? 'Creating…' : 'Create QR code'}
        </button>
      </div>

      <div>
        <div className="qr-preview">
          {dataUrl
            ? <img src={dataUrl} alt="Generated QR code preview"/>
            : <span style={{ fontSize: 11, color: 'var(--muted)' }}>Your QR code will appear here after you create it.</span>}
        </div>
        {dataUrl && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <a className="secondary-button" href={dataUrl} download={downloadName}>
              <Download size={14}/> Download PNG
            </a>
            <button className="quiet-button" onClick={copyContent}>
              <Copy size={13}/> Copy content
            </button>
          </div>
        )}
      </div>
    </div>

    {notice && (
      <p className={`status-message ${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
        {notice.text}
      </p>
    )}
  </div>;
}
