import { useState } from 'react';
import { Check, Copy, Dices, Eye, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';

const sets = {
  lower: 'abcdefghijkmnopqrstuvwxyz',
  upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  digits: '23456789',
  symbols: '!@#$%&*+-=?_',
};

function secureIndex(max: number): number {
  const ceiling = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  do { crypto.getRandomValues(buffer); } while (buffer[0] >= ceiling);
  return buffer[0] % max;
}

function secureShuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = secureIndex(index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [enabled, setEnabled] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [output, setOutput] = useState('');
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState('');
  const [count, setCount] = useState(1);

  function generate() {
    const groups = Object.entries(enabled).filter(([, active]) => active).map(([key]) => sets[key as keyof typeof sets]);
    if (!groups.length) { setNotice('Choose at least one character group.'); return; }
    if (length < groups.length) { setNotice('Choose a length at least as large as the number of enabled character groups.'); return; }
    const all = groups.join('');
    const characters = groups.map((group) => group[secureIndex(group.length)]);
    while (characters.length < length) characters.push(all[secureIndex(all.length)]);
    setOutput(secureShuffle(characters).join(''));
    setVisible(false);
    setNotice('Generated locally with the browser cryptographic random-number generator.');
  }

  async function copy() {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); setNotice('Password copied. Store it in a password manager.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Generate a strong, random password.</h2><p>Choose the length and character groups. The browser uses cryptographic randomness; nothing is sent to MINOAK.</p></div><span className="tool-icon"><ShieldCheck size={17}/></span></div>
    <div className="password-output"><code>{output ? visible ? output : '•'.repeat(output.length) : 'Your password will appear here'}</code><div>{output && <button type="button" className="quiet-button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={16}/> : <Eye size={16}/>}</button>}<button type="button" className="quiet-button" onClick={copy} disabled={!output} aria-label="Copy password"><Copy size={16}/></button></div></div>
    <div className="form-group"><div className="range-line"><label className="field-label" htmlFor="password-length">Password length</label><strong>{length} characters</strong></div><input id="password-length" type="range" min="8" max="64" value={length} onChange={(event) => setLength(Number(event.target.value))}/></div>
    <div className="password-options">{Object.entries({ lower: 'Lowercase letters', upper: 'Uppercase letters', digits: 'Numbers', symbols: 'Symbols' }).map(([key, label]) => <label key={key} className="password-option"><input type="checkbox" checked={enabled[key as keyof typeof enabled]} onChange={(event) => setEnabled((current) => ({ ...current, [key]: event.target.checked }))}/><span>{label}</span></label>)}</div>
    <div className="form-group"><label className="field-label" htmlFor="password-count">How many passwords?</label><select id="password-count" className="select" value={count} onChange={(event) => setCount(Number(event.target.value))}><option value={1}>One password</option><option value={3}>Three passwords</option><option value={5}>Five passwords</option></select></div>
    <button className="primary-button" type="button" onClick={() => { generate(); if (count > 1) setNotice('Choose one at a time to keep the result easy to copy.'); }}><Dices size={14}/> Generate password</button>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">MINOAK does not store generated passwords. Avoid sharing them or leaving them visible on a shared device. A password manager is a better place to keep passwords.</p>
  </div>;
}
