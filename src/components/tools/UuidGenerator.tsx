import { useState } from 'react';
import { Copy, Dices, Download, RefreshCw } from 'lucide-react';

function makeUuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState<string[]>(() => Array.from({ length: 5 }, makeUuid));
  const [notice, setNotice] = useState('');

  function generate() {
    setIds(Array.from({ length: count }, makeUuid));
    setNotice(count + ' new UUID v4 identifiers generated with cryptographic randomness.');
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice('Copied to clipboard.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Make unique IDs in a click.</h2><p>Generate UUID version 4 identifiers for records, test data, applications and local projects.</p></div><span className="tool-icon"><Dices size={17}/></span></div>
    <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="uuid-count">Number of UUIDs</label><select className="select" id="uuid-count" value={count} onChange={(event) => setCount(Number(event.target.value))}><option value={1}>1</option><option value={5}>5</option><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></div><div className="form-group" style={{ justifyContent: 'end' }}><button className="primary-button" type="button" onClick={generate}><RefreshCw size={14}/> Generate new IDs</button></div></div>
    <div className="uuid-list">{ids.map((id) => <div className="uuid-row" key={id}><code>{id}</code><button className="quiet-button" type="button" onClick={() => copy(id)} aria-label="Copy UUID"><Copy size={14}/></button></div>)}</div>
    <div className="uuid-actions"><button className="secondary-button" type="button" onClick={() => copy(ids.join('\n'))}><Copy size={14}/> Copy all</button><a className="secondary-button" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(ids.join('\n'))} download="minoak-uuids.txt"><Download size={14}/> Download .txt</a></div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">UUID v4 values are generated using the browser's cryptographic random-number generator. They are identifiers, not authentication secrets.</p>
  </div>;
}
