import { useMemo, useState } from 'react';
import { Copy, Download, Plus, Trash2 } from 'lucide-react';
import { buildGradientCss } from '../../lib/extra-tools';

type Stop = { id: number; color: string; position: number };

export default function GradientBuilder() {
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>([
    { id: 1, color: '#B96C50', position: 0 },
    { id: 2, color: '#607466', position: 100 },
  ]);
  const [notice, setNotice] = useState('');
  const css = useMemo(() => buildGradientCss(angle, stops), [angle, stops]);

  function update(id: number, patch: Partial<Stop>) {
    setStops((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  async function copy() {
    try { await navigator.clipboard.writeText('background: ' + css + ';'); setNotice('CSS background declaration copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Build a gradient that feels right.</h2><p>Adjust the angle and colour stops, preview the result and copy ready-to-use CSS.</p></div><span className="tool-icon"><span className="gradient-icon-mark"/></span></div>
    <div className="gradient-preview" style={{ background: css }} aria-label="Gradient preview"/>
    <div className="form-group"><div className="range-line"><label className="field-label" htmlFor="gradient-angle">Direction</label><strong>{angle}°</strong></div><input id="gradient-angle" type="range" min="0" max="360" value={angle} onChange={(event) => setAngle(Number(event.target.value))}/></div>
    <div className="gradient-stops">{stops.map((stop, index) => <div className="gradient-stop" key={stop.id}><span>STOP {index + 1}</span><input type="color" aria-label={'Stop ' + (index + 1) + ' colour'} value={stop.color} onChange={(event) => update(stop.id, { color: event.target.value })}/><input aria-label={'Stop ' + (index + 1) + ' position'} type="range" min="0" max="100" value={stop.position} onChange={(event) => update(stop.id, { position: Number(event.target.value) })}/><strong>{stop.position}%</strong>{stops.length > 2 && <button className="quiet-button" type="button" aria-label={'Remove stop ' + (index + 1)} onClick={() => setStops((items) => items.filter((item) => item.id !== stop.id))}><Trash2 size={13}/></button>}</div>)}</div>
    <button className="secondary-button" type="button" disabled={stops.length >= 6} onClick={() => setStops((items) => [...items, { id: Math.max(...items.map((item) => item.id)) + 1, color: '#F5F4EF', position: Math.round(100 / (items.length)) }])}><Plus size={14}/> Add colour stop</button>
    <div className="result-panel"><div className="result-top"><strong>CSS output</strong><span>Linear gradient</span></div><pre className="json-output"><code>background: {css};</code></pre><button className="primary-button" type="button" onClick={copy}><Copy size={14}/> Copy CSS</button><a className="secondary-button" href={'data:text/css;charset=utf-8,' + encodeURIComponent('.gradient-example {\n  background: ' + css + ';\n}\n')} download="minoak-gradient.css"><Download size={14}/> Download CSS</a></div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">The generated CSS uses standard linear-gradient syntax and does not include external assets or dependencies.</p>
  </div>;
}
