import { useMemo, useState } from 'react';
import { ArrowDownUp, Ruler } from 'lucide-react';
import { convertUnit, UNIT_DEFINITIONS, type UnitCategory } from '../../lib/extra-tools';

const categories: Array<{ value: UnitCategory; label: string }> = [
  { value: 'length', label: 'Length' }, { value: 'mass', label: 'Weight & mass' },
  { value: 'temperature', label: 'Temperature' }, { value: 'area', label: 'Area' },
  { value: 'volume', label: 'Volume' }, { value: 'speed', label: 'Speed' },
  { value: 'time', label: 'Time' }, { value: 'data', label: 'Digital storage' },
];

export default function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState('m');
  const [to, setTo] = useState('km');
  const units = UNIT_DEFINITIONS[category];
  const options = Object.entries(units);
  const converted = useMemo(() => {
    if (!value.trim()) return null;
    const number = Number(value);
    if (!Number.isFinite(number)) return { error: 'Enter a valid number.' };
    try { return { result: convertUnit(number, category, from, to) }; }
    catch (error) { return { error: error instanceof Error ? error.message : 'Could not convert these units.' }; }
  }, [value, category, from, to]);

  function changeCategory(next: UnitCategory) {
    const nextOptions = Object.keys(UNIT_DEFINITIONS[next]);
    setCategory(next);
    setFrom(nextOptions[0]);
    setTo(nextOptions[1] ?? nextOptions[0]);
  }

  return <div>
    <div className="workspace-title"><div><h2>One converter. Eight useful categories.</h2><p>Convert everyday measurements without hunting for a separate calculator for each unit.</p></div><span className="tool-icon"><Ruler size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="unit-category">Category</label><select className="select" id="unit-category" value={category} onChange={(event) => changeCategory(event.target.value as UnitCategory)}>{categories.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></div>
    <div className="form-group"><label className="field-label" htmlFor="unit-value">Value</label><input id="unit-value" className="field unit-value" type="number" step="any" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Enter a value"/></div>
    <div className="unit-convert-grid">
      <div className="form-group"><label className="field-label" htmlFor="unit-from">From</label><select className="select" id="unit-from" value={from} onChange={(event) => setFrom(event.target.value)}>{options.map(([id, unit]) => <option value={id} key={id}>{unit.label}</option>)}</select></div>
      <button className="unit-swap" type="button" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}><ArrowDownUp size={16}/></button>
      <div className="form-group"><label className="field-label" htmlFor="unit-to">To</label><select className="select" id="unit-to" value={to} onChange={(event) => setTo(event.target.value)}>{options.map(([id, unit]) => <option value={id} key={id}>{unit.label}</option>)}</select></div>
    </div>
    <div className="unit-answer"><span>Converted value</span><strong aria-live="polite">{converted && typeof converted.result === 'number' ? new Intl.NumberFormat('en-US', { maximumSignificantDigits: 12 }).format(converted.result) : '—'}</strong><small>{converted && typeof converted.result === 'number' ? units[to]?.label : converted?.error ?? 'Enter a value to convert.'}</small></div>
    {converted && 'error' in converted && <p className="status-message error" role="alert">{converted.error}</p>}
    <p className="privacy-note">Digital storage uses decimal kilobytes (1 KB = 1,000 bytes) and binary kibibytes (1 KiB = 1,024 bytes). Temperature and physical units use standard conversion factors.</p>
  </div>;
}
