import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Scissors } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { parsePdfPageGroups, PDF_LIMITS } from '../../lib/tool-logic';

type SplitResult = { label: string; url: string; pageCount: number };

function fileSize(bytes: number) {
  return bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB';
}

export default function PdfSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState('1-3; 4-6');
  const [results, setResults] = useState<SplitResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => results.forEach((result) => URL.revokeObjectURL(result.url)), [results]);

  async function selectFile(next?: File) {
    if (!next) return;
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setMessage('Choose a PDF document.');
      return;
    }
    if (next.size > PDF_LIMITS.maxTotalBytes) {
      setMessage('This PDF is larger than the 100 MB browser-processing limit.');
      return;
    }
    setMessage('Reading PDF pages…');
    setResults([]);
    try {
      const document = await PDFDocument.load(await next.arrayBuffer());
      const count = document.getPageCount();
      if (!count) throw new Error('This PDF does not contain any pages.');
      setFile(next);
      setPageCount(count);
      setRanges('1-' + Math.min(3, count) + (count > 3 ? '; 4-' + count : ''));
      setMessage(count + ' pages are ready to split.');
    } catch (error) {
      setFile(null);
      setPageCount(0);
      setMessage(error instanceof Error ? error.message : 'This PDF could not be opened. It may be damaged or password-protected.');
    }
  }

  async function split() {
    if (!file || !pageCount || busy) return;
    setBusy(true);
    setMessage('');
    setResults([]);
    try {
      const groups = parsePdfPageGroups(ranges, pageCount);
      const source = await PDFDocument.load(await file.arrayBuffer());
      const nextResults: SplitResult[] = [];
      for (let index = 0; index < groups.length; index += 1) {
        const group = groups[index];
        const output = await PDFDocument.create();
        const pages = await output.copyPages(source, group.pages);
        pages.forEach((page) => output.addPage(page));
        const bytes = await output.save();
        const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
        nextResults.push({
          label: group.label,
          url: URL.createObjectURL(blob),
          pageCount: group.pages.length,
        });
      }
      setResults(nextResults);
      setMessage(nextResults.length + ' PDF ' + (nextResults.length === 1 ? 'file is' : 'files are') + ' ready.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The PDF could not be split.');
    } finally {
      setBusy(false);
    }
  }

  const baseName = file?.name.replace(/\.pdf$/i, '') || 'minoak';

  return <div>
    <div className="workspace-title">
      <div><h2>Separate the pages you need.</h2><p>Choose page ranges and create one PDF for each group. Nothing is uploaded.</p></div>
      <span className="tool-icon"><Scissors size={17}/></span>
    </div>

    <div className="upload-zone">
      <FileText size={26}/>
      <strong>{file ? file.name : 'Choose a PDF to split'}</strong>
      <span>{file ? pageCount + ' pages · ' + fileSize(file.size) : 'One PDF · Up to 100 MB'}</span>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => { selectFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
      <button className="secondary-button" type="button" disabled={busy} onClick={() => inputRef.current?.click()}>{file ? 'Choose another PDF' : 'Browse PDF'}</button>
    </div>

    {file && <div className="result-panel">
      <div className="form-group" style={{ marginTop: 0 }}>
        <label className="field-label" htmlFor="pdf-page-groups">Page groups</label>
        <textarea id="pdf-page-groups" className="textarea" value={ranges} onChange={(event) => { setRanges(event.target.value); setResults([]); setMessage(''); }} rows={3} />
        <p className="status-message">Use commas for pages in one output and semicolons to create separate PDFs. Example: 1-3, 5; 6-8.</p>
      </div>
      <div className="stats-inline"><span>Source pages: <strong>{pageCount}</strong></span><span>Output groups: <strong>{ranges.split(';').filter((part) => part.trim()).length}</strong></span></div>
      <button className="primary-button" type="button" onClick={split} disabled={busy || !ranges.trim()}><Scissors size={14}/>{busy ? 'Splitting…' : 'Split PDF'}</button>
    </div>}

    {results.length > 0 && <div className="result-panel">
      <strong className="result-success">Your PDFs are ready</strong>
      {results.map((result, index) => <div className="result-top" style={{ borderTop: '1px solid var(--line)', paddingTop: 12, marginTop: 12 }} key={result.label}>
        <span style={{ fontSize: 11 }}>{result.label} · {result.pageCount} pages</span>
        <a className="secondary-button" href={result.url} download={baseName + '-' + String(index + 1).padStart(2, '0') + '.pdf'}><Download size={14}/> Download</a>
      </div>)}
    </div>}

    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}><FileText size={14}/> PDF data is read and written in your browser. The original file is not changed.</p>
  </div>;
}
