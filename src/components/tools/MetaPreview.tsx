import { useMemo, useState } from 'react';
import { Copy, ExternalLink, RotateCcw } from 'lucide-react';

export default function MetaPreview() {
  const [title, setTitle] = useState('A clear page title for your website');
  const [description, setDescription] = useState('Write a useful summary that tells people what this page offers and why it is worth opening.');
  const [url, setUrl] = useState('https://example.com/your-page');
  const [message, setMessage] = useState('');
  const titleStatus = title.length <= 60 ? 'Good working length' : 'Longer titles may be shortened';
  const descriptionStatus = description.length <= 160 ? 'Good working length' : 'Longer descriptions may be shortened';
  const parsedUrl = useMemo(() => { try { return new URL(url); } catch { return null; } }, [url]);
  const hostname = parsedUrl?.hostname || url.replace(/^https?:\/\//, '').split('/')[0] || 'your-site.com';
  const path = parsedUrl?.pathname.split('/').filter(Boolean).join(' › ') || '';
  function escapeAttribute(value: string) { return value.replaceAll('&', '&amp;').replaceAll('\"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
  async function copyTags() {
    const text = `<title>${escapeAttribute(title)}</title>\n<meta name="description" content="${escapeAttribute(description)}">`; 
    try { await navigator.clipboard.writeText(text); setMessage('Meta tags copied.'); } catch { setMessage('Clipboard access is unavailable in this browser.'); }
  }
  return <div>
    <div className="workspace-title"><div><h2>See your search snippet before it goes live.</h2><p>Draft a page title and description, then preview how the result could look.</p></div><span className="tool-icon"><ExternalLink size={17}/></span></div>
    <div className="tool-two-col">
      <div>
        <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="meta-url">Page address</label><input id="meta-url" className="field" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/page"/></div>
        <div className="form-group"><label className="field-label" htmlFor="meta-title">Page title</label><input id="meta-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100}/><div className="range-line" style={{ marginTop: 7 }}><span>{titleStatus}</span><strong>{title.length}/60</strong></div></div>
        <div className="form-group"><label className="field-label" htmlFor="meta-description">Meta description</label><textarea id="meta-description" className="textarea" style={{ minHeight: 116 }} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={240}/><div className="range-line" style={{ marginTop: 7 }}><span>{descriptionStatus}</span><strong>{description.length}/160</strong></div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="primary-button" onClick={copyTags}><Copy size={14}/> Copy meta tags</button><button className="secondary-button" onClick={() => { setTitle('A clear page title for your website'); setDescription('Write a useful summary that tells people what this page offers and why it is worth opening.'); setUrl('https://example.com/your-page'); setMessage('Preview reset.'); }}><RotateCcw size={13}/> Reset</button></div>
      </div>
      <div>
        <span className="field-label">Search result preview</span>
        <div className="preview-browser"><div className="preview-browser-bar"><i/><i/><i/><span style={{ marginLeft: 8, color: 'var(--muted)', fontSize: 9 }}>Search preview</span></div><div className="google-preview"><div className="site-url">{hostname}{path ? ` › ${path}` : ''}</div><div className="site-title">{title || 'Your page title'}</div><div className="site-desc">{description || 'Your meta description will appear here.'}</div></div></div>
        <p className="status-message">Search engines may choose a different title or description. Length guidance is a practical preview, not a ranking rule.</p>
      </div>
    </div>
    {message && <p className="status-message success" role="status">{message}</p>}
  </div>;
}
