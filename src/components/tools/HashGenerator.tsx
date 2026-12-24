import { useState } from 'react';
import { Copy, FileCheck2, Fingerprint, Upload } from 'lucide-react';

const MAX_FILE_BYTES = 50 * 1024 * 1024;
type Digest = 'SHA-256' | 'SHA-384' | 'SHA-512';

export default function HashGenerator() {
  const [mode, setMode] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('');
  const [algorithm, setAlgorithm] = useState<Digest>('SHA-256');
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function generate() {
    if (mode === 'file' && !file) { setNotice('Choose a file first.'); return; }
    if (file && file.size > MAX_FILE_BYTES) { setNotice('Files are limited to 50 MB for browser hashing.'); return; }
    if (mode === 'text' && !text) { setNotice('Enter some text first.'); return; }
    if (!globalThis.crypto?.subtle) { setNotice('Web Crypto is unavailable. Use a secure HTTPS website.'); return; }
    setBusy(true);
    setNotice('');
    setHash('');
    try {
      const data = mode === 'file' && file ? await file.arrayBuffer() : new TextEncoder().encode(text);
      const digest = await crypto.subtle.digest(algorithm, data);
      const result = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      setHash(result);
      setNotice(algorithm + ' hash generated locally.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The hash could not be generated.');
    } finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(hash); setNotice('Hash copied to clipboard.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Check a file or text fingerprint.</h2><p>Generate SHA-256, SHA-384 or SHA-512 digests locally using Web Crypto.</p></div><span className="tool-icon"><Fingerprint size={17}/></span></div>
    <div className="segmented-row"><button type="button" className={mode === 'text' ? 'segment active' : 'segment'} onClick={() => { setMode('text'); setHash(''); setNotice(''); }}>Text</button><button type="button" className={mode === 'file' ? 'segment active' : 'segment'} onClick={() => { setMode('file'); setHash(''); setNotice(''); }}>File</button></div>
    {mode === 'text' ? <div className="form-group"><label className="field-label" htmlFor="hash-text">Text to hash</label><textarea className="textarea" id="hash-text" rows={6} value={text} onChange={(event) => { setText(event.target.value); setHash(''); }}/></div> : <div className="upload-zone"><Upload size={24}/><strong>{file?.name ?? 'Choose a file'}</strong><span>Up to 50 MB · Any file type</span><input type="file" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setHash(''); }}/><label className="secondary-button" htmlFor="hash-file">Browse files</label><input id="hash-file" type="file" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setHash(''); }}/></div>}
    <div className="form-group"><label className="field-label" htmlFor="hash-algorithm">Hash algorithm</label><select className="select" id="hash-algorithm" value={algorithm} onChange={(event) => { setAlgorithm(event.target.value as Digest); setHash(''); }}><option>SHA-256</option><option>SHA-384</option><option>SHA-512</option></select></div>
    <button className="primary-button" type="button" disabled={busy} onClick={generate}><FileCheck2 size={14}/>{busy ? 'Generating…' : 'Generate hash'}</button>
    {hash && <div className="hash-result"><span>{algorithm}</span><code>{hash}</code><button className="secondary-button" type="button" onClick={copy}><Copy size={14}/> Copy hash</button></div>}
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">This tool calculates a digest; it does not encrypt data or prove who created a file. File content is read locally and never uploaded to MINOAK.</p>
  </div>;
}
