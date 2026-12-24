import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, Type } from 'lucide-react';
import { getReadabilityMetrics, getTextStatistics, transformText, type TextTransform } from '../../lib/tool-logic';

export default function TextCounter() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const stats = useMemo(() => getTextStatistics(text), [text]);
  const readability = useMemo(() => getReadabilityMetrics(text), [text]);

  function transform(mode: TextTransform) {
    setText(transformText(text, mode));
    setMessage('Text updated.');
    setCopied(false);
  }

  function clearText() {
    setText('');
    setCopied(false);
    setMessage('Text cleared.');
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setMessage('Text copied.');
    } catch {
      setMessage('Clipboard access is unavailable in this browser.');
    }
  }

  return <div>
    <div className="workspace-title"><div><h2>Get a quick read on your text.</h2><p>Count words, estimate readability, tidy spacing and change text without sending it anywhere.</p></div><span className="tool-icon"><Type size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="counter-text">Your text</label><textarea id="counter-text" className="textarea" style={{ minHeight: 220 }} value={text} onChange={(event) => { setText(event.target.value); setCopied(false); setMessage(''); }} placeholder="Paste or type your text here…"/></div>
    <div className="tool-two-col" style={{ marginTop: 17 }}>
      <div className="result-panel" style={{ marginTop: 0 }}><strong style={{ fontSize: 11 }}>Text statistics</strong><div className="stats-inline" aria-live="polite" aria-atomic="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px 10px', marginTop: 16 }}><span>Words<br/><strong style={{ fontSize: 22 }}>{stats.words}</strong></span><span>Characters<br/><strong style={{ fontSize: 22 }}>{stats.characters}</strong></span><span>Without spaces<br/><strong style={{ fontSize: 22 }}>{stats.noSpaces}</strong></span><span>Sentences<br/><strong style={{ fontSize: 22 }}>{stats.sentences}</strong></span><span>Lines<br/><strong style={{ fontSize: 22 }}>{stats.lines}</strong></span><span>Paragraphs<br/><strong style={{ fontSize: 22 }}>{stats.paragraphs}</strong></span></div><p className="status-message">Estimated reading time: {stats.readingMinutes} min at 225 words per minute.</p></div>
      <div><span className="field-label">Quick actions</span><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 7 }}><button className="secondary-button" disabled={!text} onClick={() => transform('upper')}>UPPERCASE</button><button className="secondary-button" disabled={!text} onClick={() => transform('lower')}>lowercase</button><button className="secondary-button" disabled={!text} onClick={() => transform('title')}>Title Case</button><button className="secondary-button" disabled={!text} onClick={() => transform('trim')}>Clean spacing</button><button className="secondary-button" disabled={!text} onClick={() => transform('lines')}>Remove duplicates</button><button className="secondary-button" disabled={!text} onClick={clearText}><Eraser size={13}/> Clear</button></div><button className="primary-button" onClick={copyText} disabled={!text} style={{ marginTop: 10 }}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy text'}</button>{message && <p className="status-message" role="status">{message}</p>}</div>
    </div>
    <div className="result-panel readability-panel"><div className="result-top"><strong>Readability estimate</strong><span className="result-success">{readability.label}</span></div>{readability.score === null ? <p className="status-message">Add text to estimate how easy it may be to read.</p> : <><div className="readability-score">{readability.score}<small>/100</small></div><div className="readability-meter"><span style={{ width: readability.score + '%' }}/></div><div className="stats-inline"><span>Average sentence: <strong>{readability.averageSentenceLength} words</strong></span><span>Syllables per word: <strong>{readability.syllablesPerWord}</strong></span></div><p className="status-message">This is an approximate Flesch Reading Ease score for English. It uses heuristic syllable counting and should be treated as an editing guide, not a grade or judgement of the writer.</p></>}</div>
    <p className="status-message">For a detailed before-and-after comparison, use the <a href="/tools/text-diff/">Text diff tool</a>.</p>
  </div>;
}
