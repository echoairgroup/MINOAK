import { useState } from 'react';
import { Copy, Link2, RefreshCw } from 'lucide-react';
import { slugify } from '../../lib/extra-tools';

export default function SlugGenerator() {
  const [input, setInput] = useState('A Better Way to Build Useful Websites');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [lowercase, setLowercase] = useState(true);
  const [stripNumbers, setStripNumbers] = useState(false);
  const [notice, setNotice] = useState('');
  const base = slugify(input);
  const output = (lowercase ? base : base.replace(/(^|-)([a-z])/gu, (_match, prefix, letter) => prefix + letter.toUpperCase()))
    .replaceAll('-', separator)
    .replace(stripNumbers ? /\d+/gu : /$^/gu, '')
    .replace(new RegExp(separator === '-' ? '-{2,}' : '_{2,}', 'gu'), separator)
    .replace(new RegExp('^' + (separator === '-' ? '-' : '_') + '+|' + (separator === '-' ? '-' : '_') + '+$', 'gu'), '');

  async function copy() {
    try { await navigator.clipboard.writeText(output); setNotice('URL slug copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Turn a title into a clean URL.</h2><p>Create readable URL slugs from page titles, article names and product labels.</p></div><span className="tool-icon"><Link2 size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="slug-source">Title or phrase</label><textarea className="textarea" id="slug-source" rows={4} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste a title…"/></div>
    <div className="slug-controls"><label><input type="checkbox" checked={lowercase} onChange={(event) => setLowercase(event.target.checked)}/> Lowercase</label><label><input type="checkbox" checked={stripNumbers} onChange={(event) => setStripNumbers(event.target.checked)}/> Remove numbers</label><label className="slug-separator">Separator <select className="select" value={separator} onChange={(event) => setSeparator(event.target.value as '-' | '_')}><option value="-">Hyphen -</option><option value="_">Underscore _</option></select></label></div>
    <div className="slug-output"><span>Generated slug</span><code>{output || 'your-url-slug'}</code><button className="primary-button" type="button" onClick={copy} disabled={!output}><Copy size={14}/> Copy slug</button></div>
    <div className="result-panel"><strong>Example URL</strong><p className="slug-example">https://example.com/articles/{output || 'your-url-slug'}</p></div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">Accents are normalised, punctuation is removed and repeated separators are collapsed. The input is processed locally.</p>
  </div>;
}
