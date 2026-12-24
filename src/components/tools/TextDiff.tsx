import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, GitCompareArrows } from 'lucide-react';
import { buildLineDiff } from '../../lib/tool-logic';

export default function TextDiff() {
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [showOnlyChanges, setShowOnlyChanges] = useState(false);
  const [message, setMessage] = useState('');
  const result = useMemo(() => {
    try {
      if (!before && !after) return null;
      return { value: buildLineDiff(before, after), error: '' };
    } catch (error) {
      return { value: null, error: error instanceof Error ? error.message : 'The text could not be compared.' };
    }
  }, [before, after]);

  async function copyDiff() {
    if (!result?.value) return;
    const output = result.value.lines.map((line) => (line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  ') + line.value).join('\n');
    try {
      await navigator.clipboard.writeText(output);
      setMessage('Diff copied to clipboard.');
    } catch {
      setMessage('Clipboard access is unavailable in this browser.');
    }
  }

  const rows = result?.value?.lines.filter((line) => !showOnlyChanges || line.kind !== 'same') ?? [];

  return <div>
    <div className="workspace-title"><div><h2>See exactly what changed.</h2><p>Compare two versions line by line. Additions and removals are marked clearly, and text stays in your browser.</p></div><span className="tool-icon"><GitCompareArrows size={17}/></span></div>
    <div className="tool-two-col">
      <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="diff-before">Original text</label><textarea id="diff-before" className="textarea" rows={12} value={before} onChange={(event) => { setBefore(event.target.value); setMessage(''); }} placeholder="Paste the first version here…"/></div>
      <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="diff-after">Updated text</label><textarea id="diff-after" className="textarea" rows={12} value={after} onChange={(event) => { setAfter(event.target.value); setMessage(''); }} placeholder="Paste the second version here…"/></div>
    </div>
    {result?.error && <p className="status-message error" role="alert">{result.error}</p>}
    {result?.value && <div className="result-panel">
      <div className="stats-inline" style={{ marginTop: 0 }}>
        <span>Added: <strong>{result.value.added}</strong></span>
        <span>Removed: <strong>{result.value.removed}</strong></span>
        <span>Unchanged: <strong>{result.value.unchanged}</strong></span>
      </div>
      <div className="result-top" style={{ marginTop: 14 }}>
        <strong>Line-by-line changes</strong>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 10 }}><input type="checkbox" checked={showOnlyChanges} onChange={(event) => setShowOnlyChanges(event.target.checked)}/> Only changes</label>
      </div>
      <div className="diff-list" aria-live="polite">
        {rows.map((line, index) => <div className={'diff-line diff-' + line.kind} key={index}><span className="diff-mark">{line.kind === 'added' ? '+' : line.kind === 'removed' ? '−' : ' '}</span><span className="diff-number">{line.oldLine ?? ''}</span><span className="diff-number">{line.newLine ?? ''}</span><code>{line.value || ' '}</code></div>)}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 13 }}><button className="primary-button" type="button" onClick={copyDiff}><Copy size={14}/> Copy diff</button><button className="secondary-button" type="button" onClick={() => { setBefore(after); setAfter(before); setMessage('The two versions were swapped.'); }}><ArrowLeftRight size={14}/> Swap versions</button></div>
    </div>}
    {message && <p className="status-message" role="status">{message}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}>Comparison is local. For predictable performance, each side is limited to 400 lines.</p>
  </div>;
}
