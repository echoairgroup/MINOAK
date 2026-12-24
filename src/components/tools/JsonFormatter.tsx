import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileJson, Minimize2, WandSparkles } from 'lucide-react';

const MAX_JSON_CHARS = 1_000_000;

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, sortDeep(item)]));
  }
  return value;
}

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [message, setMessage] = useState('');
  const [compact, setCompact] = useState(false);
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);
  const summary = useMemo(() => {
    if (!output) return null;
    try {
      const value = JSON.parse(output) as unknown;
      const kind = Array.isArray(value) ? 'Array' : value === null ? 'Null' : typeof value === 'object' ? 'Object' : typeof value;
      const count = value && typeof value === 'object' ? Object.keys(value).length : 0;
      return { kind, count };
    } catch {
      return null;
    }
  }, [output]);

  function transform(mode: 'pretty' | 'compact') {
    if (input.length > MAX_JSON_CHARS) {
      setMessage('This editor supports up to 1 MB of JSON text.');
      return;
    }
    try {
      const parsed = JSON.parse(input) as unknown;
      const value = sortKeys ? sortDeep(parsed) : parsed;
      const next = JSON.stringify(value, null, mode === 'pretty' ? 2 : 0);
      setOutput(next);
      setCompact(mode === 'compact');
      setCopied(false);
      setMessage('Valid JSON · ' + next.length.toLocaleString('en-US') + ' characters after formatting.');
    } catch (error) {
      setOutput('');
      const description = error instanceof Error ? error.message : 'Invalid JSON syntax.';
      setMessage(description);
    }
  }

  async function copy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setMessage('Formatted JSON copied.');
    } catch {
      setMessage('Clipboard access is unavailable in this browser.');
    }
  }

  function download() {
    if (!output) return;
    const url = URL.createObjectURL(new Blob([output], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'formatted.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div>
    <div className="workspace-title"><div><h2>Make JSON easier to read.</h2><p>Validate, pretty-print, minify or sort object keys without sending data anywhere.</p></div><span className="tool-icon"><FileJson size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="json-input">JSON input</label><textarea id="json-input" className="textarea json-editor" rows={11} value={input} onChange={(event) => { setInput(event.target.value); setOutput(''); setMessage(''); setCopied(false); }} placeholder={'{\n  "name": "Example",\n  "active": true\n}'} spellCheck={false}/><div className="range-line"><span>Maximum input size: 1 MB</span><strong>{input.length.toLocaleString('en-US')} / 1,000,000</strong></div></div>
    <div className="form-row"><label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 10 }}><input type="checkbox" checked={sortKeys} onChange={(event) => setSortKeys(event.target.checked)}/> Sort object keys alphabetically</label><span className="status-message" style={{ margin: 0 }}>Arrays keep their original order.</span></div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}><button className="primary-button" type="button" disabled={!input.trim()} onClick={() => transform('pretty')}><WandSparkles size={14}/> Format JSON</button><button className="secondary-button" type="button" disabled={!input.trim()} onClick={() => transform('compact')}><Minimize2 size={14}/> Minify</button></div>
    {message && <p className={'status-message ' + (output ? 'success' : 'error')} role="status">{message}</p>}
    {output && <div className="result-panel"><div className="result-top"><strong>{compact ? 'Compact JSON' : 'Formatted JSON'}</strong><span className="result-success">{summary?.kind}{summary?.count ? ' · ' + summary.count + ' top-level entries' : ''}</span></div><pre className="json-output"><code>{output}</code></pre><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}><button className="primary-button" type="button" onClick={copy}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy JSON'}</button><button className="secondary-button" type="button" onClick={download}><Download size={14}/> Download .json</button></div></div>}
    <p className="privacy-note" style={{ marginTop: 16 }}>Parsing and formatting run locally in your browser. JSON is not sent to an API or saved to a database.</p>
  </div>;
}
