import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, RefreshCw } from 'lucide-react';
import { decodeBase64, encodeBase64 } from '../../lib/extra-tools';

type Mode = 'base64' | 'url' | 'html';

function transform(value: string, mode: Mode, action: 'encode' | 'decode'): string {
  if (mode === 'base64') return action === 'encode' ? encodeBase64(value) : decodeBase64(value);
  if (mode === 'url') {
    try { return action === 'encode' ? encodeURIComponent(value) : decodeURIComponent(value.replaceAll('+', ' ')); }
    catch { throw new Error('The URL-encoded value contains an invalid escape sequence.'); }
  }
  if (action === 'encode') return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  if (typeof DOMParser === 'undefined') throw new Error('HTML entity decoding is not available in this browser.');
  return new DOMParser().parseFromString(value, 'text/html').documentElement.textContent ?? '';
}

export default function TextEncoder() {
  const [mode, setMode] = useState<Mode>('base64');
  const [action, setAction] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState('');
  const output = useMemo(() => {
    if (!input) return '';
    try { return transform(input, mode, action); }
    catch (error) { return error instanceof Error ? 'ERROR: ' + error.message : 'ERROR: Could not transform this value.'; }
  }, [input, mode, action]);
  const hasError = output.startsWith('ERROR:');

  async function copy() {
    try { await navigator.clipboard.writeText(output); setNotice('Output copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Encode and decode everyday strings.</h2><p>Convert Base64, URL components or HTML entities. Unicode text is supported.</p></div><span className="tool-icon"><ArrowLeftRight size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="encoder-mode">Format</label><select className="select" id="encoder-mode" value={mode} onChange={(event) => { setMode(event.target.value as Mode); setNotice(''); }}><option value="base64">Base64 (UTF-8)</option><option value="url">URL component</option><option value="html">HTML entities</option></select></div>
    <div className="segmented-row"><button className={action === 'encode' ? 'segment active' : 'segment'} type="button" onClick={() => setAction('encode')}>Encode</button><button className={action === 'decode' ? 'segment active' : 'segment'} type="button" onClick={() => setAction('decode')}>Decode</button></div>
    <div className="form-group"><label className="field-label" htmlFor="encoder-input">{action === 'encode' ? 'Original text' : 'Encoded text'}</label><textarea className="textarea" rows={7} id="encoder-input" value={input} onChange={(event) => { setInput(event.target.value); setNotice(''); }} placeholder="Paste text here…"/></div>
    <div className="result-panel"><div className="result-top"><strong>Output</strong><span>{output.length.toLocaleString('en-US')} characters</span></div><pre className="json-output encoder-output" aria-live="polite">{output || 'Your result appears here.'}</pre>{output && !hasError && <button className="secondary-button" type="button" onClick={copy}><Copy size={14}/> Copy output</button>}{hasError && <p className="status-message error" role="alert">{output.replace('ERROR: ', '')}</p>}</div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">Encoding is not encryption. Do not treat Base64, URL encoding or HTML entities as a way to protect sensitive information.</p>
  </div>;
}
