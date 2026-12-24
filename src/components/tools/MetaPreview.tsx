import { useMemo, useState } from 'react';
import { Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { buildSocialMetaTags, countCharacters, parseMetaPreviewAddress } from '../../lib/tool-logic';

type Notice = { text: string; tone: 'error' | 'success' };
const DEFAULT_TITLE = 'A clear page title for your website';
const DEFAULT_DESCRIPTION = 'Write a useful summary that tells people what this page offers and why it is worth opening.';
const DEFAULT_URL = 'https://example.com/your-page';

export default function MetaPreview() {
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [description, setDescription] = useState(DEFAULT_DESCRIPTION);
  const [url, setUrl] = useState(DEFAULT_URL);
  const [imageUrl, setImageUrl] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const titleLength = countCharacters(title);
  const descriptionLength = countCharacters(description);
  const address = useMemo(() => parseMetaPreviewAddress(url), [url]);
  const imageAddress = useMemo(() => parseMetaPreviewAddress(imageUrl), [imageUrl]);

  async function copyTags() {
    if (!address) {
      setNotice({ text: 'Enter a valid page address before copying tags.', tone: 'error' });
      return;
    }
    try {
      await navigator.clipboard.writeText(buildSocialMetaTags(title, description, url.trim(), imageAddress ? imageUrl.trim() : ''));
      setNotice({ text: 'Title, description, Open Graph and Twitter tags copied.', tone: 'success' });
    } catch {
      setNotice({ text: 'Clipboard access is unavailable in this browser.', tone: 'error' });
    }
  }

  function reset() {
    setTitle(DEFAULT_TITLE);
    setDescription(DEFAULT_DESCRIPTION);
    setUrl(DEFAULT_URL);
    setImageUrl('');
    setNotice({ text: 'Preview reset.', tone: 'success' });
  }

  return <div>
    <div className="workspace-title"><div><h2>See your page before it gets shared.</h2><p>Preview search snippets and social cards, then copy the corresponding HTML tags.</p></div><span className="tool-icon"><ExternalLink size={17}/></span></div>
    <div className="tool-two-col">
      <div>
        <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="meta-url">Page address</label><input id="meta-url" className="field" type="url" value={url} aria-invalid={!address} aria-describedby="meta-url-help" onChange={(event) => { setUrl(event.target.value); setNotice(null); }} placeholder="https://example.com/page"/><p className={'status-message ' + (address ? '' : 'error')} id="meta-url-help">{address ? 'Use the full canonical page address.' : 'Enter a complete http:// or https:// address.'}</p></div>
        <div className="form-group"><label className="field-label" htmlFor="meta-title">Page title</label><input id="meta-title" className="field" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100}/><div className="range-line" style={{ marginTop: 7 }}><span>{titleLength <= 60 ? 'Good working length' : 'Longer titles may be shortened'}</span><strong>{titleLength}/60</strong></div></div>
        <div className="form-group"><label className="field-label" htmlFor="meta-description">Meta description</label><textarea id="meta-description" className="textarea" style={{ minHeight: 116 }} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={240}/><div className="range-line" style={{ marginTop: 7 }}><span>{descriptionLength <= 160 ? 'Good working length' : 'Longer descriptions may be shortened'}</span><strong>{descriptionLength}/160</strong></div></div>
        <div className="form-group"><label className="field-label" htmlFor="meta-image">Social share image URL (optional)</label><input id="meta-image" className="field" type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://example.com/social-card.jpg" aria-invalid={Boolean(imageUrl.trim()) && !imageAddress}/><p className="status-message">{!imageUrl.trim() ? 'A 1200 × 630 image is a useful starting point for social cards.' : imageAddress ? 'Image URL looks valid.' : 'Use a complete http:// or https:// image URL.'}</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="primary-button" type="button" onClick={copyTags}><Copy size={14}/> Copy social meta tags</button><button className="secondary-button" type="button" onClick={reset}><RotateCcw size={13}/> Reset</button></div>
      </div>
      <div className="meta-preview-stack">
        <div><span className="field-label">Search result preview</span><div className="preview-browser"><div className="preview-browser-bar"><i/><i/><i/><span style={{ marginLeft: 8, color: 'var(--muted)', fontSize: 9 }}>Search preview</span></div><div className="google-preview"><div className="site-url">{address ? address.hostname + (address.path ? ' › ' + address.path : '') : 'Enter a valid website address'}</div><div className="site-title">{title || 'Your page title'}</div><div className="site-desc">{description || 'Your meta description will appear here.'}</div></div></div></div>
        <div><span className="field-label">Social share preview</span><div className="social-preview">{imageAddress && <img src={imageUrl} alt="Social preview image" onError={(event) => { event.currentTarget.style.display = 'none'; }}/>}<div className="social-preview-copy"><small>{address?.hostname ?? 'YOUR WEBSITE'}</small><strong>{title || 'Your page title'}</strong><p>{description || 'Your social description will appear here.'}</p></div></div><p className="status-message">Open Graph and X/Twitter cards can be displayed differently by each platform. Actual previews depend on the image being publicly reachable.</p></div>
      </div>
    </div>
    {notice && <p className={'status-message ' + notice.tone} role={notice.tone === 'error' ? 'alert' : 'status'}>{notice.text}</p>}
  </div>;
}
