import { useMemo, useState } from 'react';
import { Copy, Pipette } from 'lucide-react';
import { hexToRgb, rgbToHsl } from '../../lib/extra-tools';

export default function ColorConverter() {
  const [hex, setHex] = useState('#B96C50');
  const [notice, setNotice] = useState('');
  const converted = useMemo(() => {
    try {
      const [red, green, blue] = hexToRgb(hex);
      const [hue, saturation, lightness] = rgbToHsl(red, green, blue);
      return { red, green, blue, hue, saturation, lightness, valid: true };
    } catch { return { red: 0, green: 0, blue: 0, hue: 0, saturation: 0, lightness: 0, valid: false }; }
  }, [hex]);

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice(value + ' copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Translate colour values without guessing.</h2><p>Convert HEX, RGB and HSL values and see a live colour sample.</p></div><span className="tool-icon"><Pipette size={17}/></span></div>
    <div className="colour-converter-preview" style={{ background: converted.valid ? hex : '#e8e5dc' }}><span>{converted.valid ? hex.toUpperCase() : 'Check your HEX value'}</span></div>
    <div className="form-group"><label className="field-label" htmlFor="colour-converter-hex">HEX colour</label><div className="colour-entry"><input type="color" value={converted.valid ? hex : '#000000'} aria-label="Choose a colour" onChange={(event) => { setHex(event.target.value.toUpperCase()); setNotice(''); }}/><input className="field" id="colour-converter-hex" value={hex} onChange={(event) => { setHex(event.target.value); setNotice(''); }} spellCheck={false}/></div></div>
    {!converted.valid ? <p className="status-message error" role="alert">Enter a six-digit HEX colour, such as #B96C50.</p> : <div className="colour-values">
      <button type="button" onClick={() => copy(hex.toUpperCase())}><span>HEX</span><strong>{hex.toUpperCase()}</strong><Copy size={14}/></button>
      <button type="button" onClick={() => copy('rgb(' + converted.red + ', ' + converted.green + ', ' + converted.blue + ')')}><span>RGB</span><strong>{converted.red}, {converted.green}, {converted.blue}</strong><Copy size={14}/></button>
      <button type="button" onClick={() => copy('hsl(' + converted.hue + ', ' + converted.saturation + '%, ' + converted.lightness + '%)')}><span>HSL</span><strong>{converted.hue}°, {converted.saturation}%, {converted.lightness}%</strong><Copy size={14}/></button>
    </div>}
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">RGB channels are 0–255. HSL hue is 0–360 degrees and saturation/lightness are percentages.</p>
  </div>;
}
