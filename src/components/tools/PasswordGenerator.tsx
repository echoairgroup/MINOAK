import { useState } from 'react';
import { Copy, Dices, Eye, EyeOff, ShieldCheck } from 'lucide-react';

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
  const [outputs, setOutputs] = useState<string[]>([]);
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState('');
  const [count, setCount] = useState(1);

  function generate() {
    const groups = Object.entries(enabled).filter(([, active]) => active).map(([key]) => sets[key as keyof typeof sets]);
    if (!groups.length) { setNotice('Choose at least one character group.'); return; }
    if (length < groups.length) { setNotice('Choose a length at least as large as the number of enabled character groups.'); return; }
    try {
      const all = groups.join('');
      const makeOne = () => {
        const characters = groups.map((group) => group[secureIndex(group.length)]);
        while (characters.length < length) characters.push(all[secureIndex(all.length)]);
        return secureShuffle(characters).join('');
      };
      setOutputs(Array.from({ length: count }, makeOne));
      setVisible(false);
      setNotice(count + ' password' + (count === 1 ? '' : 's') + ' generated locally with the browser cryptographic random-number generator.');
    } catch {
      setNotice('Secure random generation is unavailable in this browser context. Open MINOAK over HTTPS.');
    }
  }

  async function copy(value: string) {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setNotice('Password copied. Store it in a password manager.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Generate a strong, random password.</h2><p>Choose the length and character groups. The browser uses cryptographic randomness; nothing is sent to MINOAK.</p></div><span className="tool-icon"><ShieldCheck size={17}/></span></div>
    {outputs.length > 0 && <div className="password-output-list">{outputs.map((output, index) => <div className="password-output" key={index}><span className="password-index">{String(index + 1).padStart(2, '0')}</span><code>{visible ? output : '•'.repeat(output.length)}</code><button type="button" className="quiet-button" onClick={() => copy(output)} aria-label={'Copy password ' + (index + 1)}><Copy size={16}/></button></div>)}<button type="button" className="quiet-button" onClick={() => setVisible((value) => !value)}>{visible ? <EyeOff size={14}/> : <Eye size={14}/>} {visible ? 'Hide passwords' : 'Show passwords'}</button><button type="button" className="secondary-button" onClick={() => copy(outputs.join('\n'))}><Copy size={14}/> Copy all</button></div>}
    <div className="form-group"><div className="range-line"><label className="field-label" htmlFor="password-length">Password length</label><strong>{length} characters</strong></div><input id="password-length" type="range" min="8" max="64" value={length} onChange={(event) => { setLength(Number(event.target.value)); setOutputs([]); }}/></div>
    <div className="password-options">{Object.entries({ lower: 'Lowercase letters', upper: 'Uppercase letters', digits: 'Numbers', symbols: 'Symbols' }).map(([key, label]) => <label key={key} className="password-option"><input type="checkbox" checked={enabled[key as keyof typeof enabled]} onChange={(event) => { setEnabled((current) => ({ ...current, [key]: event.target.checked })); setOutputs([]); }}/><span>{label}</span></label>)}</div>
    <div className="form-group"><label className="field-label" htmlFor="password-count">How many passwords?</label><select id="password-count" className="select" value={count} onChange={(event) => setCount(Number(event.target.value))}><option value={1}>One password</option><option value={3}>Three passwords</option><option value={5}>Five passwords</option></select></div>
    <button className="primary-button" type="button" onClick={generate}><Dices size={14}/> Generate password</button>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">MINOAK does not store generated passwords. Avoid sharing them or leaving them visible on a shared device. A password manager is a better place to keep passwords.</p>
  </div>;
}
