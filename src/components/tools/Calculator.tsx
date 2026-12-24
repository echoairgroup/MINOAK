import { useState } from 'react';
import { Calculator as CalculatorIcon, Copy, Delete, History, RotateCcw } from 'lucide-react';
import { calculateExpression } from '../../lib/extra-tools';

export default function Calculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState<Array<{ expression: string; result: string }>>([]);

  function calculate() {
    try {
      const value = calculateExpression(expression);
      const formatted = Number(value.toPrecision(12)).toString();
      setResult(formatted);
      setError('');
      setHistory((items) => [{ expression, result: formatted }, ...items].slice(0, 8));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not calculate this expression.');
    }
  }

  function insert(value: string) {
    setExpression((current) => current + value);
    setError('');
  }

  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result); setError('Result copied.'); }
    catch { setError('Clipboard access is unavailable in this browser.'); }
  }

  const keys = [
    ['7','8','9','/','('], ['4','5','6','*',')'], ['1','2','3','-','%'], ['0','.','pi','+','**'],
  ];

  return <div>
    <div className="workspace-title"><div><h2>A calculator that goes a little further.</h2><p>Use brackets, percentages, powers, constants and scientific functions. No JavaScript is executed.</p></div><span className="tool-icon"><CalculatorIcon size={17}/></span></div>
    <div className="calculator-display">
      <label className="field-label" htmlFor="calculator-expression">Expression</label>
      <input id="calculator-expression" className="calculator-expression" value={expression} onChange={(event) => { setExpression(event.target.value); setError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') calculate(); if (event.key === 'Escape') { setExpression(''); setResult(''); } }} placeholder="(24 + 16) × 1.21"/>
      <div className="calculator-result"><span>Result</span><strong aria-live="polite">{result || '—'}</strong></div>
      {error && <p className="status-message" role="status">{error}</p>}
      <div className="calculator-keys">
        {keys.map((row, index) => <div className="calculator-key-row" key={index}>{row.map((key) => <button type="button" className="secondary-button calculator-key" key={key} onClick={() => insert(key)}>{key}</button>)}</div>)}
        <div className="calculator-key-row">
          {['sin(', 'cos(', 'tan(', 'sqrt(', 'log('].map((key) => <button className="secondary-button calculator-key calculator-function-key" type="button" key={key} onClick={() => insert(key)}>{key}</button>)}
        </div>
      </div>
      <div className="calculator-actions">
        <button className="quiet-button" type="button" onClick={() => { setExpression((value) => value.slice(0, -1)); setError(''); }}><Delete size={14}/> Backspace</button>
        <button className="quiet-button" type="button" onClick={() => { setExpression(''); setResult(''); setError(''); }}><RotateCcw size={14}/> Clear</button>
        <button className="primary-button" type="button" onClick={calculate}>Calculate</button>
      </div>
      {result && <button className="secondary-button" type="button" onClick={copy}><Copy size={13}/> Copy result</button>}
    </div>
    <div className="calculator-reference"><strong>Supported functions</strong><p><code>sqrt(x)</code>, <code>abs(x)</code>, <code>sin(x)</code>, <code>cos(x)</code>, <code>tan(x)</code>, <code>log(x)</code>, <code>ln(x)</code>, <code>round(x)</code>, <code>floor(x)</code>, <code>ceil(x)</code>, <code>min(a,b)</code>, <code>max(a,b)</code>. Trigonometry uses radians. Constants: <code>pi</code> and <code>e</code>.</p></div>
    {history.length > 0 && <div className="result-panel"><div className="result-top"><strong><History size={13}/> Recent calculations</strong><button className="quiet-button" type="button" onClick={() => setHistory([])}>Clear history</button></div>{history.map((item, index) => <button className="calculator-history-row" type="button" key={index} onClick={() => { setExpression(item.expression); setResult(item.result); }}><span>{item.expression}</span><strong>{item.result}</strong></button>)}</div>}
  </div>;
}
