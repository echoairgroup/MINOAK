import { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Contrast } from 'lucide-react';
import { getContrastRatio } from '../../lib/tool-logic';

const DEFAULT_FOREGROUND = '#252A26';
const DEFAULT_BACKGROUND = '#F5F4EF';
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

type ColourSide = 'foreground' | 'background';

export default function ContrastChecker() {
  const [foreground, setForeground] = useState(DEFAULT_FOREGROUND);
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  const [foregroundInput, setForegroundInput] = useState(DEFAULT_FOREGROUND);
  const [backgroundInput, setBackgroundInput] = useState(DEFAULT_BACKGROUND);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const ratio = getContrastRatio(foreground, background);
  const checks = [
    { label: 'Normal text · AA', threshold: '4.5:1', passes: ratio >= 4.5 },
    { label: 'Normal text · AAA', threshold: '7:1', passes: ratio >= 7 },
    { label: 'Large text · AA', threshold: '3:1', passes: ratio >= 3 },
    { label: 'Large text · AAA', threshold: '4.5:1', passes: ratio >= 4.5 },
    { label: 'Interface elements', threshold: '3:1', passes: ratio >= 3 },
  ];

  function updateColour(side: ColourSide, value: string) {
    const next = value.toUpperCase();
    setCopied(false);
    setMessage('');

    if (side === 'foreground') {
      setForegroundInput(next);
      if (HEX_PATTERN.test(next)) setForeground(next);
      else setMessage('Enter a six-digit HEX value, such as #252A26.');
    } else {
      setBackgroundInput(next);
      if (HEX_PATTERN.test(next)) setBackground(next);
      else setMessage('Enter a six-digit HEX value, such as #F5F4EF.');
    }
  }

  function restoreValidColour(side: ColourSide) {
    if (side === 'foreground' && !HEX_PATTERN.test(foregroundInput)) {
      setForegroundInput(foreground);
      setMessage('The last valid foreground colour has been kept.');
    }
    if (side === 'background' && !HEX_PATTERN.test(backgroundInput)) {
      setBackgroundInput(background);
      setMessage('The last valid background colour has been kept.');
    }
  }

  function swapColours() {
    setForeground(background);
    setBackground(foreground);
    setForegroundInput(background);
    setBackgroundInput(foreground);
    setCopied(false);
    setMessage('Foreground and background swapped.');
  }

  async function copyCss() {
    try {
      await navigator.clipboard.writeText(`color: ${foreground};\nbackground-color: ${background};`);
      setCopied(true);
      setMessage('CSS colour declarations copied.');
    } catch {
      setCopied(false);
      setMessage('Clipboard access is unavailable in this browser.');
    }
  }

  return (
    <div>
      <div className="workspace-title">
        <div>
          <h2>Check two colours together.</h2>
          <p>See how readable your foreground colour is on its background.</p>
        </div>
        <span className="tool-icon"><Contrast size={17} /></span>
      </div>

      <div className="contrast-controls">
        <div className="contrast-control">
          <label className="field-label" htmlFor="contrast-foreground">Text / foreground</label>
          <div className="contrast-colour-entry">
            <input
              className="contrast-colour-picker"
              type="color"
              value={foreground}
              onChange={(event) => updateColour('foreground', event.target.value)}
              aria-label="Choose foreground colour"
            />
            <input
              className="field"
              id="contrast-foreground"
              value={foregroundInput}
              onChange={(event) => updateColour('foreground', event.target.value)}
              onBlur={() => restoreValidColour('foreground')}
              aria-invalid={!HEX_PATTERN.test(foregroundInput)}
              aria-describedby="contrast-message"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="contrast-swap">
          <button className="secondary-button" type="button" onClick={swapColours} aria-label="Swap foreground and background colours">
            <ArrowLeftRight size={14} /> Swap
          </button>
        </div>

        <div className="contrast-control">
          <label className="field-label" htmlFor="contrast-background">Background</label>
          <div className="contrast-colour-entry">
            <input
              className="contrast-colour-picker"
              type="color"
              value={background}
              onChange={(event) => updateColour('background', event.target.value)}
              aria-label="Choose background colour"
            />
            <input
              className="field"
              id="contrast-background"
              value={backgroundInput}
              onChange={(event) => updateColour('background', event.target.value)}
              onBlur={() => restoreValidColour('background')}
              aria-invalid={!HEX_PATTERN.test(backgroundInput)}
              aria-describedby="contrast-message"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      </div>

      <div className="contrast-result">
        <div>
          <span className="contrast-kicker">Contrast ratio</span>
          <strong className="contrast-ratio">{ratio.toFixed(2)}<small>:1</small></strong>
        </div>
        <div className="contrast-result-note">
          <span className={ratio >= 4.5 ? "contrast-dot" : "contrast-dot is-low"} aria-hidden="true" />
          <span>{ratio >= 4.5 ? 'Good contrast for normal text' : ratio >= 3 ? 'Suitable for large text only' : 'Low contrast — choose another colour'}</span>
        </div>
      </div>

      <div className="contrast-preview" style={{ color: foreground, backgroundColor: background }}>
        <span className="contrast-preview-label">Live preview</span>
        <h3>Readable by design.</h3>
        <p>Good contrast helps more people read your work, in more situations.</p>
        <span className="contrast-preview-small">THE QUICK CHECK · Aa 123</span>
      </div>

      <div className="contrast-checks" aria-label="WCAG contrast results">
        <div className="contrast-checks-heading">
          <h3>Accessibility checks</h3>
          <span>WCAG contrast guidance</span>
        </div>
        {checks.map((check) => (
          <div className="contrast-check-row" key={check.label}>
            <span>{check.label}</span>
            <span className="contrast-threshold">{check.threshold}</span>
            <span className={check.passes ? 'contrast-status is-pass' : 'contrast-status is-fail'}>
              {check.passes ? 'Pass' : 'Does not pass'}
            </span>
          </div>
        ))}
      </div>

      <div className="contrast-actions">
        <p className="status-message" id="contrast-message" role="status" aria-live="polite">
          {message || 'Change either colour to update the ratio and checks.'}
        </p>
        <button className="primary-button" type="button" onClick={copyCss}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy CSS'}
        </button>
      </div>
    </div>
  );
}
