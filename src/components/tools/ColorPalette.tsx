import { useState } from 'react';
import { Check, Copy, Shuffle, SwatchBook } from 'lucide-react';
import { buildPalette, type PaletteSwatch } from '../../lib/tool-logic';

const DEFAULT_COLOUR = '#B96C50';

export default function ColorPalette() {
  const [base, setBase] = useState(DEFAULT_COLOUR);
  const [hexInput, setHexInput] = useState(DEFAULT_COLOUR);
  const [palette, setPalette] = useState<PaletteSwatch[]>(() => buildPalette(DEFAULT_COLOUR));
  const [copied, setCopied] = useState('');
  const [message, setMessage] = useState('');

  function updateBase(value: string) {
    const next = value.toUpperCase();
    setBase(next);
    setHexInput(next);
    setPalette(buildPalette(next));
    setCopied('');
    setMessage('');
  }

  function randomize() {
    const hex = `#${Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0')}`.toUpperCase();
    updateBase(hex);
    setMessage('A new palette is ready.');
  }

  async function copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setMessage(key === 'all' ? 'Palette copied as HEX values.' : `${value} copied.`);
    } catch {
      setMessage('Clipboard access is unavailable in this browser.');
    }
  }

  return <div>
    <div className="workspace-title">
      <div>
        <h2>Find a set that belongs together.</h2>
        <p>Build a simple five-colour palette from a colour you like.</p>
      </div>
      <span className="tool-icon"><SwatchBook size={17}/></span>
    </div>

    <div className="form-row" style={{ alignItems: 'end' }}>
      <div className="form-group">
        <label className="field-label" htmlFor="base-color">Starting colour</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input
            id="base-color"
            type="color"
            value={base}
            onChange={(event) => updateBase(event.target.value)}
            style={{ width: 52, height: 42, border: '1px solid var(--line)', background: 'white', padding: 3, borderRadius: 4 }}
          />
          <input
            className="field"
            value={hexInput}
            onChange={(event) => {
              const next = event.target.value;
              setHexInput(next);
              if (/^#[0-9a-f]{6}$/i.test(next)) {
                updateBase(next);
              } else {
                setMessage('Enter a six-digit HEX colour, for example #B96C50.');
              }
            }}
            onBlur={() => {
              if (!/^#[0-9a-f]{6}$/i.test(hexInput)) {
                setHexInput(base);
                setMessage('The last valid colour has been kept.');
              }
            }}
            aria-label="Base colour HEX value"
            aria-invalid={!/^#[0-9a-f]{6}$/i.test(hexInput)}
            aria-describedby="palette-colour-help"
          />
        </div>
        <p className="status-message" id="palette-colour-help">Use the picker or enter a six-digit HEX value.</p>
      </div>

      <div className="form-group" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="secondary-button" onClick={randomize}><Shuffle size={14}/> Surprise me</button>
        <button className="primary-button" onClick={() => copy(palette.map((item) => item.hex).join('\n'), 'all')}>
          {copied === 'all' ? <Check size={14}/> : <Copy size={14}/>} Copy palette
        </button>
      </div>
    </div>

    <div className="palette-swatches">
      {palette.map((item, index) => (
        <button
          key={item.hex + index}
          type="button"
          className="swatch"
          onClick={() => copy(item.hex, String(index))}
          title={`Copy ${item.hex}`}
          aria-label={`Copy ${item.label} colour ${item.hex}`}
        >
          <div className="swatch-color" style={{ background: item.hex }}/>
          <div className="swatch-code">{copied === String(index) ? 'COPIED' : item.hex}</div>
        </button>
      ))}
    </div>

    <p className="status-message" role="status">
      {message || 'Select a swatch to copy its HEX value, or copy all five at once.'}
    </p>
  </div>;
}
