import { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, FilePlus2, FileText, LockKeyhole, RefreshCw, Trash2 } from 'lucide-react';
import { validatePdfSelection } from '../../lib/tool-logic';

function sizeLabel(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1_048_576).toFixed(2)} MB`;
}

export default function PdfMerger() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Release generated PDF data when a new result replaces it or this tool unmounts.
  useEffect(() => {
    if (!resultUrl) return;
    return () => URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  function addFiles(list: FileList | null) {
    if (!list || busy) return;

    const incoming = Array.from(list);
    const validationMessage = validatePdfSelection(files, incoming);
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    setFiles((current) => [...current, ...incoming]);
    setResultUrl('');
    setMessage('');
  }

  function move(index: number, direction: -1 | 1) {
    if (busy) return;

    const target = index + direction;
    if (target < 0 || target >= files.length) return;

    const copy = [...files];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setFiles(copy);
    setResultUrl('');
    setMessage('');
  }

  function removeFile(index: number) {
    if (busy) return;
    setFiles((current) => current.filter((_file, fileIndex) => fileIndex !== index));
    setResultUrl('');
    setMessage('');
  }

  async function merge() {
    if (files.length < 2) {
      setMessage('Add at least two PDF files to merge.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const merged = await PDFDocument.create();

      for (const file of files) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        const pages = await merged.copyPages(source, source.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }

      const bytes = await merged.save();
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setMessage('Could not merge these files. Check that each PDF is valid, readable and not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  return <div>
    <div className="workspace-title">
      <div>
        <h2>Bring documents together.</h2>
        <p>Combine PDFs in the order you choose. Your files stay in this browser.</p>
      </div>
      <span className="tool-icon"><FileText size={17}/></span>
    </div>

    <div
      className="upload-zone"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }}
    >
      <FilePlus2 size={26}/>
      <strong>Drop PDF files here, or browse</strong>
      <span>PDF documents only · Up to 15 files · 100 MB total</span>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(event) => {
          addFiles(event.target.files);
          event.currentTarget.value = '';
        }}
        style={{ display: 'none' }}
      />
      <button className="secondary-button" disabled={busy} onClick={() => inputRef.current?.click()}>
        <FilePlus2 size={14}/> Add PDFs
      </button>
    </div>

    {files.length > 0 && <div className="result-panel">
      <div className="result-top">
        <strong>{files.length} {files.length === 1 ? 'document' : 'documents'} selected</strong>
        <button
          className="quiet-button"
          disabled={busy}
          onClick={() => {
            setFiles([]);
            setResultUrl('');
            setMessage('');
          }}
        >
          <Trash2 size={13}/> Clear all
        </button>
      </div>

      <div role="list" aria-label="PDF merge order" style={{ marginTop: 12, display: 'grid', gap: 7 }}>
        {files.map((file, index) => <div
          key={`${file.name}-${index}-${file.size}`}
          role="listitem"
          style={{ background: '#fffefa', border: '1px solid var(--line)', padding: '9px 10px', display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <span style={{ color: 'var(--rust)', fontSize: 10, fontWeight: 800, width: 18 }}>{String(index + 1).padStart(2, '0')}</span>
          <FileText size={15} color="var(--muted)"/>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 680, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: 9, marginTop: 3 }}>{sizeLabel(file.size)}</div>
          </div>
          <button className="quiet-button" aria-label={`Move ${file.name} up`} disabled={busy || index === 0} onClick={() => move(index, -1)}><ArrowUp size={13}/></button>
          <button className="quiet-button" aria-label={`Move ${file.name} down`} disabled={busy || index === files.length - 1} onClick={() => move(index, 1)}><ArrowDown size={13}/></button>
          <button className="quiet-button" aria-label={`Remove ${file.name}`} disabled={busy} onClick={() => removeFile(index)}><Trash2 size={13}/></button>
        </div>)}
      </div>

      <div style={{ marginTop: 15, display: 'flex', flexWrap: 'wrap', gap: 9, alignItems: 'center' }}>
        <button className="primary-button" onClick={merge} disabled={busy || files.length < 2}>
          {busy ? <RefreshCw size={14} className="spin"/> : <FilePlus2 size={14}/>}
          {busy ? 'Merging…' : 'Merge PDFs'}
        </button>
        {resultUrl && (
          <a className="secondary-button" href={resultUrl} download="minoak-merged.pdf">
            <Download size={14}/> Download merged PDF
          </a>
        )}
      </div>
    </div>}

    {resultUrl && <div className="result-panel" aria-live="polite">
      <span className="result-success">✓ Your merged PDF is ready.</span>
      <p className="status-message">The output contains the pages from each file in the order shown above.</p>
    </div>}

    {message && <p className="status-message error" role="alert">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 18 }}>
      <LockKeyhole size={14}/> Files are read and combined locally in your browser. They are not sent to a MINOAK server.
    </p>
  </div>;
}
