import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, Type } from 'lucide-react';

export default function TextCounter() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/u).length : 0;
    const sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/gu) || []).filter((part) => part.trim()).length : 0;
    const lines = text ? text.split(/\r\n|\r|\n/u).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/u).filter((part) => part.trim()).length : 0;
    const readingMinutes = words ? Math.max(1, Math.ceil(words / 225)) : 0;
    return { words, characters: text.length, noSpaces: text.replace(/\s/gu, '').length, sentences, lines, paragraphs, readingMinutes };
  }, [text]);
  function transform(mode: 'upper' | 'lower' | 'title' | 'trim' | 'lines') {
    if (mode === 'upper') setText(text.toLocaleUpperCase());
    if (mode === 'lower') setText(text.toLocaleLowerCase());
    if (mode === 'title') setText(text.toLocaleLowerCase().replace(/(^|\s)\p{L}/gu, (match) => match.toLocaleUpperCase()));
    if (mode === 'trim') setText(text.split(/\r\n|\r|\n/u).map((line) => line.trim().replace(/\s+/gu, ' ')).filter(Boolean).join('\n'));
    if (mode === 'lines') setText([...new Set(text.split(/\r\n|\r|\n/u))].join('\n'));
    setMessage('Text updated.'); setCopied(false);
  }
  async function copyText() {
    try { await navigator.clipboard.writeText(text); setCopied(true); setMessage('Text copied.'); }
    catch { setMessage('Clipboard access is unavailable in this browser.'); }
  }
  return <div>
    <div className="workspace-title"><div><h2>Get a quick read on your text.</h2><p>Count, tidy and change text without sending it anywhere.</p></div><span className="tool-icon"><Type size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="counter-text">Your text</label><textarea id="counter-text" className="textarea" style={{ minHeight: 220 }} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} placeholder="Paste or type your text here…"/></div>
    <div className="tool-two-col" style={{ marginTop: 17 }}>
      <div className="result-panel" style={{ marginTop: 0 }}>
        <strong style={{ fontSize: 11 }}>Text statistics</strong>
        <div className="stats-inline" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px 10px', marginTop: 16 }}>
          <span>Words<br/><strong style={{ fontSize: 22 }}>{stats.words}</strong></span>
          <span>Characters<br/><strong style={{ fontSize: 22 }}>{stats.characters}</strong></span>
          <span>Without spaces<br/><strong style={{ fontSize: 22 }}>{stats.noSpaces}</strong></span>
          <span>Sentences<br/><strong style={{ fontSize: 22 }}>{stats.sentences}</strong></span>
          <span>Lines<br/><strong style={{ fontSize: 22 }}>{stats.lines}</strong></span>
          <span>Paragraphs<br/><strong style={{ fontSize: 22 }}>{stats.paragraphs}</strong></span>
        </div>
        <p className="status-message">Estimated reading time: {stats.readingMinutes} min at 225 words per minute.</p>
      </div>
      <div>
        <span className="field-label">Quick actions</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 7 }}>
          <button className="secondary-button" onClick={() => transform('upper')}>UPPERCASE</button><button className="secondary-button" onClick={() => transform('lower')}>lowercase</button>
          <button className="secondary-button" onClick={() => transform('title')}>Title Case</button><button className="secondary-button" onClick={() => transform('trim')}>Clean spacing</button>
          <button className="secondary-button" onClick={() => transform('lines')}>Remove duplicates</button><button className="secondary-button" onClick={() => { setText(''); setCopied(false); setMessage('Text cleared.'); }}><Eraser size={13}/> Clear</button>
        </div>
        <button className="primary-button" onClick={copyText} disabled={!text} style={{ marginTop: 10 }}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy text'}</button>
        {message && <p className="status-message" role="status">{message}</p>}
      </div>
    </div>
  </div>;
}
