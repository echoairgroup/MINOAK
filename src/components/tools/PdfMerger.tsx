import { useEffect, useRef, useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, FilePlus2, FileText, LockKeyhole, RefreshCw, RotateCw, Trash2 } from 'lucide-react';
import { PDF_LIMITS, validatePdfSelection } from '../../lib/tool-logic';

type Source = { id: string; file: File; pageCount: number };
type MergePage = { id: string; sourceId: string; pageIndex: number; rotation: number };

function sizeLabel(bytes: number) {
  return bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB';
}

export default function PdfMerger() {
  const [sources, setSources] = useState<Source[]>([]);
  const [pages, setPages] = useState<MergePage[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const documents = useRef(new Map<string, PDFDocument>());
  const idSequence = useRef(0);

  useEffect(() => {
    if (!resultUrl) return;
    return () => URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  async function addFiles(list: FileList | null) {
    if (!list || busy) return;
    const incoming = Array.from(list);
    const validation = validatePdfSelection(
      sources.map((source) => ({ name: source.file.name, type: source.file.type, size: source.file.size })),
      incoming.map((file) => ({ name: file.name, type: file.type, size: file.size })),
    );
    if (validation) {
      setMessage(validation);
      return;
    }
    if (sources.length + incoming.length > PDF_LIMITS.maxFiles) {
      setMessage('Choose up to ' + PDF_LIMITS.maxFiles + ' PDF files.');
      return;
    }

    setBusy(true);
    setMessage('Reading PDF pages…');
    const nextSources = [...sources];
    const nextPages = [...pages];
    try {
      for (const file of incoming) {
        const document = await PDFDocument.load(await file.arrayBuffer());
        const pageCount = document.getPageCount();
        if (!pageCount) throw new Error(file.name + ' does not contain any pages.');
        if (nextPages.length + pageCount > 500) throw new Error('The merged document is limited to 500 pages for reliable browser processing.');
        const id = 'source-' + (++idSequence.current);
        documents.current.set(id, document);
        nextSources.push({ id, file, pageCount });
        for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
          nextPages.push({ id: 'page-' + idSequence.current + '-' + pageIndex, sourceId: id, pageIndex, rotation: 0 });
        }
      }
      setSources(nextSources);
      setPages(nextPages);
      setResultUrl('');
      setMessage(nextSources.length + ' files · ' + nextPages.length + ' pages ready to arrange.');
    } catch (error) {
      setSources(nextSources);
      setPages(nextPages);
      setMessage(error instanceof Error ? error.message : 'A selected PDF could not be opened. Check that it is readable and not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  function changePage(index: number, patch: Partial<MergePage>) {
    if (busy) return;
    setPages((current) => current.map((page, pageIndex) => pageIndex === index ? { ...page, ...patch } : page));
    setResultUrl('');
    setMessage('');
  }

  function movePage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= pages.length || busy) return;
    setPages((current) => {
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
    setResultUrl('');
  }

  function removePage(index: number) {
    if (busy) return;
    setPages((current) => current.filter((_page, pageIndex) => pageIndex !== index));
    setResultUrl('');
    setMessage('');
  }

  function removeSource(id: string) {
    if (busy) return;
    setPages((current) => current.filter((page) => page.sourceId !== id));
    setSources((current) => current.filter((source) => source.id !== id));
    documents.current.delete(id);
    setResultUrl('');
    setMessage('');
  }

  async function merge() {
    if (!pages.length || busy) {
      setMessage('Add at least one PDF page to create a document.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const merged = await PDFDocument.create();
      for (const item of pages) {
        const source = documents.current.get(item.sourceId);
        if (!source) throw new Error('A source PDF is no longer available. Add it again.');
        const [page] = await merged.copyPages(source, [item.pageIndex]);
        if (item.rotation) page.setRotation(degrees((page.getRotation().angle + item.rotation) % 360));
        merged.addPage(page);
      }
      const bytes = await merged.save();
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      setResultUrl(URL.createObjectURL(blob));
      setMessage('Merged document created with ' + pages.length + ' pages.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not merge these pages. Check that the source PDFs are readable.');
    } finally {
      setBusy(false);
    }
  }

  const sourceFor = (id: string) => sources.find((source) => source.id === id);

  return <div>
    <div className="workspace-title"><div><h2>Put the pages in the right order.</h2><p>Combine PDFs, reorder individual pages and rotate a page before exporting.</p></div><span className="tool-icon"><FileText size={17}/></span></div>
    <div className="upload-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files); }}>
      <FilePlus2 size={26}/><strong>Drop PDF files here, or browse</strong><span>Up to 15 files · 100 MB total · 500 pages</span>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple onChange={(event) => { addFiles(event.target.files); event.currentTarget.value = ''; }}/>
      <button className="secondary-button" type="button" disabled={busy} onClick={() => inputRef.current?.click()}><FilePlus2 size={14}/> Add PDFs</button>
    </div>

    {sources.length > 0 && <div className="result-panel">
      <div className="result-top"><strong>{sources.length} documents · {pages.length} pages</strong><button className="quiet-button" type="button" disabled={busy} onClick={() => { setSources([]); setPages([]); documents.current.clear(); setResultUrl(''); setMessage('Selection cleared.'); }}><Trash2 size={13}/> Clear all</button></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, margin: '10px 0 14px' }}>
        {sources.map((source) => <span key={source.id} className="pdf-source-chip">{source.file.name} · {source.pageCount} pages <button type="button" aria-label={'Remove ' + source.file.name} disabled={busy} onClick={() => removeSource(source.id)}>×</button></span>)}
      </div>
      <div role="list" aria-label="PDF page order" className="pdf-page-list">
        {pages.map((page, index) => {
          const source = sourceFor(page.sourceId);
          return <div role="listitem" className="pdf-page-row" key={page.id}>
            <span className="tools-index-number">{String(index + 1).padStart(2, '0')}</span>
            <FileText size={14}/>
            <div className="pdf-page-label"><strong>{source?.file.name ?? 'PDF'}</strong><span>Page {page.pageIndex + 1}{page.rotation ? ' · rotated ' + page.rotation + '°' : ''}</span></div>
            <button type="button" className="quiet-button" aria-label={'Move page ' + (index + 1) + ' up'} disabled={busy || index === 0} onClick={() => movePage(index, -1)}><ArrowUp size={13}/></button>
            <button type="button" className="quiet-button" aria-label={'Move page ' + (index + 1) + ' down'} disabled={busy || index === pages.length - 1} onClick={() => movePage(index, 1)}><ArrowDown size={13}/></button>
            <button type="button" className="quiet-button" aria-label={'Rotate page ' + (index + 1)} disabled={busy} onClick={() => changePage(index, { rotation: (page.rotation + 90) % 360 })}><RotateCw size={13}/></button>
            <button type="button" className="quiet-button" aria-label={'Remove page ' + (index + 1)} disabled={busy} onClick={() => removePage(index)}><Trash2 size={13}/></button>
          </div>;
        })}
      </div>
      <div style={{ marginTop: 15, display: 'flex', flexWrap: 'wrap', gap: 9, alignItems: 'center' }}>
        <button className="primary-button" type="button" onClick={merge} disabled={busy || !pages.length}>{busy ? <RefreshCw size={14} className="spin"/> : <FilePlus2 size={14}/>} {busy ? 'Merging…' : 'Merge PDF pages'}</button>
        {resultUrl && <a className="secondary-button" href={resultUrl} download="minoak-merged.pdf"><Download size={14}/> Download merged PDF</a>}
      </div>
    </div>}
    {resultUrl && <p className="status-message success" role="status">Your PDF is ready. The page order and rotations shown above are applied in the download.</p>}
    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}><LockKeyhole size={14}/> Files are read and combined locally in your browser. They are not sent to a MINOAK server.</p>
  </div>;
}
