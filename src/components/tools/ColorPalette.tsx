import { useState } from 'react';
import { Check, Copy, Shuffle, SwatchBook } from 'lucide-react';

type Swatch = { hex: string; label: string };
function hexToHsl(hex: string) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h, s, l };
}
function hslToHex(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let rgb: [number, number, number];
  if (h < 60) rgb = [c, x, 0]; else if (h < 120) rgb = [x, c, 0]; else if (h < 180) rgb = [0, c, x]; else if (h < 240) rgb = [0, x, c]; else if (h < 300) rgb = [x, 0, c]; else rgb = [c, 0, x];
  return `#${rgb.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
function buildPalette(base: string): Swatch[] {
  const { h, s, l } = hexToHsl(base);
  const offsets = [-42, -20, 0, 20, 42];
  const labels = ['Shade', 'Support', 'Anchor', 'Accent', 'Highlight'];
  return offsets.map((offset, index) => ({ hex: hslToHex((h + offset + 360) % 360, Math.min(.82, Math.max(.22, s + (index === 0 ? -.08 : .02))), Math.min(.78, Math.max(.25, l + (index < 2 ? .14 : index > 2 ? -.06 : 0)))), label: labels[index] }));
}

export default function ColorPalette() {
  const [base, setBase] = useState('#B96C50');
  const [palette, setPalette] = useState<Swatch[]>(() => buildPalette('#B96C50'));
  const [copied, setCopied] = useState('');
  const [message, setMessage] = useState('');
  function updateBase(value: string) { setBase(value); setPalette(buildPalette(value)); setCopied(''); }
  function randomize() {
    const hex = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`.toUpperCase();
    setBase(hex); setPalette(buildPalette(hex)); setCopied(''); setMessage('A new palette is ready.');
  }
  async function copy(value: string, key: string) {
    try { await navigator.clipboard.writeText(value); setCopied(key); setMessage(key === 'all' ? 'Palette copied as HEX values.' : `${value} copied.`); }
    catch { setMessage('Clipboard access is unavailable in this browser.'); }
  }
  return <div>
    <div className="workspace-title"><div><h2>Find a set that belongs together.</h2><p>Build a simple five-colour palette from a colour you like.</p></div><span className="tool-icon"><SwatchBook size={17}/></span></div>
    <div className="form-row" style={{ alignItems: 'end' }}>
      <div className="form-group"><label className="field-label" htmlFor="base-color">Starting colour</label><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><input id="base-color" type="color" value={base} onChange={(e) => updateBase(e.target.value)} style={{ width: 52, height: 42, border: '1px solid var(--line)', background: 'white', padding: 3, borderRadius: 4 }}/><input className="field" value={base} onChange={(e) => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) updateBase(e.target.value.toUpperCase()); else setBase(e.target.value); }} onBlur={() => { if (!/^#[0-9a-f]{6}$/i.test(base)) updateBase('#B96C50'); }} aria-label="Base colour hex value"/></div></div>
      <div className="form-group" style={{ display: 'flex', gap: 8 }}><button className="secondary-button" onClick={randomize}><Shuffle size={14}/> Surprise me</button><button className="primary-button" onClick={() => copy(palette.map((item) => item.hex).join('\n'), 'all')}>{copied === 'all' ? <Check size={14}/> : <Copy size={14}/>} Copy palette</button></div>
    </div>
    <div className="palette-swatches">{palette.map((item, index) => <button key={item.hex + index} className="swatch" onClick={() => copy(item.hex, String(index))} title={`Copy ${item.hex}`}><div className="swatch-color" style={{ background: item.hex }}/><div className="swatch-code">{copied === String(index) ? 'COPIED' : item.hex}</div></button>)}</div>
    <p className="status-message" role="status">{message || 'Select a swatch to copy its HEX value, or copy all five at once.'}</p>
  </div>;
}
