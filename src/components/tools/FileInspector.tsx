import { useEffect, useState } from 'react';
import { Download, FileSearch, Fingerprint, Image as ImageIcon } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

const MAX_HASH_BYTES = 50 * 1024 * 1024;

type Details = {
  name: string; type: string; size: number; modified: string;
  width?: number; height?: number; pages?: number; sha256?: string;
};

function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' bytes';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

export default function FileInspector() {
  const [details, setDetails] = useState<Details | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function inspect(file?: File) {
    if (!file) return;
    setBusy(true); setNotice('Reading file metadata…'); setDetails(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const next: Details = { name: file.name, type: file.type || 'Unknown / not provided', size: file.size, modified: file.lastModified ? new Date(file.lastModified).toISOString() : 'Unknown' };
    let url = '';
    try {
      if (file.type.startsWith('image/')) {
        url = URL.createObjectURL(file);
        const image = new Image();
        image.src = url;
        await image.decode();
        next.width = image.naturalWidth;
        next.height = image.naturalHeight;
        setPreviewUrl(url);
      } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdf = await PDFDocument.load(await file.arrayBuffer());
        next.pages = pdf.getPageCount();
      }
      if (file.size <= MAX_HASH_BYTES && crypto.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
        next.sha256 = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      }
      setDetails(next);
      setNotice(file.size > MAX_HASH_BYTES ? 'Metadata inspected. SHA-256 is available for files up to 50 MB.' : 'File inspection complete. Source file stayed on this device.');
    } catch (error) {
      if (url) URL.revokeObjectURL(url);
      setPreviewUrl('');
      setDetails(next);
      setNotice(error instanceof Error ? error.message : 'Some metadata could not be read. The file may be unsupported or damaged.');
    } finally { setBusy(false); }
  }

  async function copyHash() {
    if (!details?.sha256) return;
    try { await navigator.clipboard.writeText(details.sha256); setNotice('SHA-256 copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  const report = details ? JSON.stringify(details, null, 2) : '';

  return <div>
    <div className="workspace-title"><div><h2>Find out what is inside a file.</h2><p>Inspect file type, size, dates, image dimensions, PDF page count and an optional SHA-256 fingerprint.</p></div><span className="tool-icon"><FileSearch size={17}/></span></div>
    <div className="upload-zone"><FileSearch size={26}/><strong>Choose a file to inspect</strong><span>Images, PDFs and other files · SHA-256 up to 50 MB</span><input type="file" onChange={(event) => { inspect(event.target.files?.[0]); event.currentTarget.value = ''; }}/></div>
    {busy && <p className="status-message" role="status">{notice}</p>}
    {details && <div className="result-panel"><div className="result-top"><strong>{details.name}</strong><span>{fileSize(details.size)}</span></div>{previewUrl && <img className="file-inspector-preview" src={previewUrl} alt="Selected image preview"/>}<dl className="file-details">
      <div><dt>File type</dt><dd>{details.type}</dd></div><div><dt>File size</dt><dd>{fileSize(details.size)}</dd></div><div><dt>Last modified</dt><dd>{details.modified}</dd></div>
      {details.width && <div><dt>Image dimensions</dt><dd>{details.width} × {details.height} px</dd></div>}
      {details.pages !== undefined && <div><dt>PDF pages</dt><dd>{details.pages}</dd></div>}
    </dl>{details.sha256 && <div className="hash-result"><span><Fingerprint size={13}/> SHA-256</span><code>{details.sha256}</code><button className="secondary-button" type="button" onClick={copyHash}>Copy hash</button></div>}
      <a className="secondary-button" href={'data:application/json;charset=utf-8,' + encodeURIComponent(report)} download="file-inspection.json"><Download size={14}/> Download inspection report</a>
    </div>}
    {notice && !busy && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note"><ImageIcon size={14}/> File contents are read locally. A SHA-256 hash helps compare files; it is not proof that a file is safe.</p>
  </div>;
}
