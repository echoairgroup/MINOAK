import { useMemo, useState } from 'react';
import { Copy, Download, FileSpreadsheet } from 'lucide-react';
import { csvToJson, jsonToCsv } from '../../lib/extra-tools';

export default function CsvJsonConverter() {
  const [mode, setMode] = useState<'csv-json' | 'json-csv'>('csv-json');
  const [delimiter, setDelimiter] = useState(',');
  const [input, setInput] = useState('name,role,active\nAda,Developer,true\nLinus,Engineer,false');
  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      if (mode === 'csv-json') {
        const value = csvToJson(input, delimiter);
        return { output: JSON.stringify(value, null, 2), rows: value.length, error: '' };
      }
      const parsed = JSON.parse(input) as unknown;
      const output = jsonToCsv(parsed, delimiter);
      return { output, rows: (parsed as unknown[]).length, error: '' };
    } catch (error) {
      return { output: '', rows: 0, error: error instanceof Error ? error.message : 'Could not convert this data.' };
    }
  }, [input, mode, delimiter]);

  async function copy() {
    if (!result?.output) return;
    try { await navigator.clipboard.writeText(result.output); }
    catch { /* Download remains available if clipboard access is unavailable. */ }
  }

  return <div>
    <div className="workspace-title"><div><h2>Move tabular data between formats.</h2><p>Convert CSV rows into JSON objects or export a JSON array of objects as CSV.</p></div><span className="tool-icon"><FileSpreadsheet size={17}/></span></div>
    <div className="segmented-row"><button type="button" className={mode === 'csv-json' ? 'segment active' : 'segment'} onClick={() => setMode('csv-json')}>CSV → JSON</button><button type="button" className={mode === 'json-csv' ? 'segment active' : 'segment'} onClick={() => setMode('json-csv')}>JSON → CSV</button></div>
    <div className="form-group"><label className="field-label" htmlFor="csv-delimiter">CSV delimiter</label><select className="select" id="csv-delimiter" value={delimiter} onChange={(event) => setDelimiter(event.target.value)}><option value=",">Comma (,)</option><option value=";">Semicolon (;)</option><option value={'\t'}>Tab</option></select></div>
    <div className="form-group"><label className="field-label" htmlFor="csv-json-input">{mode === 'csv-json' ? 'CSV input (first row is the header)' : 'JSON input (array of objects)'}</label><textarea className="textarea json-editor" id="csv-json-input" rows={12} value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false}/></div>
    {result?.error && <p className="status-message error" role="alert">{result.error}</p>}
    {result?.output && <div className="result-panel"><div className="result-top"><strong>Converted output</strong><span>{result.rows} records</span></div><pre className="json-output"><code>{result.output}</code></pre><div className="markdown-actions"><button type="button" className="primary-button" onClick={copy}><Copy size={14}/> Copy result</button><a className="secondary-button" href={'data:' + (mode === 'csv-json' ? 'application/json' : 'text/csv') + ';charset=utf-8,' + encodeURIComponent(result.output)} download={mode === 'csv-json' ? 'converted.json' : 'converted.csv'}><Download size={14}/> Download {mode === 'csv-json' ? 'JSON' : 'CSV'}</a></div></div>}
    <p className="privacy-note">Quoted cells, escaped quotation marks and line breaks inside CSV cells are supported. Data is parsed locally; nested JSON objects are represented as JSON strings in CSV cells.</p>
  </div>;
}
