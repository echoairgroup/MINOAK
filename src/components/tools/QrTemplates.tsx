import { useEffect, useRef, useState } from 'react';
import { QR_LIMITS, validateQrRequest } from '../../lib/tool-logic';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';

type Template = 'url' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard';
type Notice = { text: string; error?: boolean };

function wifiEscape(value: string) {
  return value.replace(/([\\;,:"])/gu, '\\$1');
}

export default function QrTemplates() {
  const [template, setTemplate] = useState<Template>('wifi');
  const [values, setValues] = useState<Record<string, string>>({ url: 'https://example.com', ssid: '', password: '', security: 'WPA', hidden: 'false', email: '', subject: '', body: '', phone: '', name: '', company: '' });
  const [foreground, setForeground] = useState('#252A26');
  const [background, setBackground] = useState('#FFFFFF');
  const [png, setPng] = useState('');
  const [svg, setSvg] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const svgUrlRef = useRef('');

  useEffect(() => () => { if (svgUrlRef.current) URL.revokeObjectURL(svgUrlRef.current); }, []);

  function clearOutput() {
    setPng('');
    setSvg('');
    if (svgUrlRef.current) URL.revokeObjectURL(svgUrlRef.current);
    svgUrlRef.current = '';
  }

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    clearOutput();
    setNotice(null);
  }

  function buildContent(): string {
    if (template === 'url') {
      const value = values.url.trim();
      if (!/^https?:\/\/\S+$/iu.test(value)) throw new Error('Enter a complete http:// or https:// address.');
      return value;
    }
    if (template === 'wifi') {
      if (!values.ssid.trim()) throw new Error('Enter the Wi-Fi network name (SSID).');
      const security = values.security === 'nopass' ? 'nopass' : values.security;
      if (security !== 'nopass' && !values.password) throw new Error('Enter the Wi-Fi password, or choose No password.');
      if (values.ssid.length > 32) throw new Error('Wi-Fi network names must be 32 characters or fewer.');
      if (values.password.length > 64) throw new Error('Wi-Fi passwords must be 64 characters or fewer.');
      return 'WIFI:T:' + security + ';S:' + wifiEscape(values.ssid) + ';' + (security === 'nopass' ? '' : 'P:' + wifiEscape(values.password) + ';') + 'H:' + (values.hidden === 'true' ? 'true' : 'false') + ';;';
    }
    if (template === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(values.email.trim())) throw new Error('Enter a valid email address.');
      return 'mailto:' + values.email.trim() + (values.subject || values.body ? '?' + new URLSearchParams({ ...(values.subject ? { subject: values.subject } : {}), ...(values.body ? { body: values.body } : {}) }).toString() : '');
    }
    if (template === 'phone') {
      const phone = values.phone.trim();
      if (!/^\+?[0-9 ()-]{6,24}$/u.test(phone)) throw new Error('Enter a valid phone number.');
      return 'tel:' + phone.replace(/[ ()-]/gu, '');
    }
    if (template === 'sms') {
      const phone = values.phone.trim();
      if (!/^\+?[0-9 ()-]{6,24}$/u.test(phone)) throw new Error('Enter a valid phone number.');
      return 'sms:' + phone.replace(/[ ()-]/gu, '') + (values.body ? '?body=' + encodeURIComponent(values.body) : '');
    }
    if (!values.name.trim()) throw new Error('Enter at least a contact name.');
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(values.email.trim())) throw new Error('Enter a valid contact email address.');
    if (values.phone && !/^\+?[0-9 ()-]{6,24}$/u.test(values.phone.trim())) throw new Error('Enter a valid contact phone number.');
    const escapeVCard = (value: string) => value.replaceAll('\\', '\\\\').replace(/\r?\n/gu, '\\n').replace(/([,;])/gu, '\\$1');
    return ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + escapeVCard(values.name.trim()), values.company ? 'ORG:' + escapeVCard(values.company.trim()) : '', values.phone ? 'TEL:' + values.phone.trim() : '', values.email ? 'EMAIL:' + values.email.trim() : '', 'END:VCARD'].filter(Boolean).join('\r\n');
  }

  async function generate() {
    try {
      const content = buildContent();
      const validation = validateQrRequest(content, foreground, background);
      if (validation) throw new Error(validation);
      if (content.length > QR_LIMITS.maxCharacters) throw new Error('Keep QR content under ' + QR_LIMITS.maxCharacters + ' characters.');
      const options = { errorCorrectionLevel: 'H' as const, margin: 4, width: 512, color: { dark: foreground, light: background } };
      const [pngResult, svgResult] = await Promise.all([
        QRCode.toDataURL(content, options),
        QRCode.toString(content, { ...options, type: 'svg' }),
      ]);
      clearOutput();
      const nextSvgUrl = URL.createObjectURL(new Blob([svgResult], { type: 'image/svg+xml' }));
      svgUrlRef.current = nextSvgUrl;
      setPng(pngResult);
      setSvg(nextSvgUrl);
      setNotice({ text: 'Template QR code generated. Test it with a second device before sharing.' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'The QR code could not be generated.', error: true });
    }
  }

  const label = template === 'url' ? 'Website or link' : template === 'wifi' ? 'Wi-Fi network' : template === 'email' ? 'Email' : template === 'phone' ? 'Phone' : template === 'sms' ? 'SMS message' : 'Contact card';

  return <div>
    <div className="workspace-title"><div><h2>Start with a useful QR format.</h2><p>Build codes for Wi-Fi access, websites, email, phone, SMS or a vCard contact.</p></div><span className="tool-icon"><QrCode size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="qr-template">Template</label><select className="select" id="qr-template" value={template} onChange={(event) => { setTemplate(event.target.value as Template); clearOutput(); setNotice(null); }}><option value="wifi">Wi-Fi connection</option><option value="url">Website / URL</option><option value="email">Email</option><option value="phone">Phone call</option><option value="sms">SMS message</option><option value="vcard">Contact card (vCard)</option></select></div>
    <div className="result-panel" style={{ marginTop: 0 }}>
      <strong>{label}</strong>
      {template === 'url' && <div className="form-group"><label className="field-label" htmlFor="qr-template-url">URL</label><input id="qr-template-url" className="field" value={values.url} onChange={(event) => update('url', event.target.value)} placeholder="https://example.com"/></div>}
      {template === 'wifi' && <>
        <div className="form-group"><label className="field-label" htmlFor="wifi-ssid">Network name (SSID)</label><input id="wifi-ssid" className="field" value={values.ssid} onChange={(event) => update('ssid', event.target.value)} autoComplete="off"/></div>
        <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="wifi-security">Security</label><select id="wifi-security" className="select" value={values.security} onChange={(event) => update('security', event.target.value)}><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">No password</option></select></div><div className="form-group"><label className="field-label" htmlFor="wifi-password">Password</label><input id="wifi-password" className="field" type="password" value={values.password} disabled={values.security === 'nopass'} onChange={(event) => update('password', event.target.value)} autoComplete="new-password"/></div></div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 10 }}><input type="checkbox" checked={values.hidden === 'true'} onChange={(event) => update('hidden', String(event.target.checked))}/> Hidden network</label>
      </>}
      {template === 'email' && <><div className="form-group"><label className="field-label" htmlFor="qr-email">Email address</label><input id="qr-email" className="field" type="email" value={values.email} onChange={(event) => update('email', event.target.value)}/></div><div className="form-group"><label className="field-label" htmlFor="qr-subject">Subject (optional)</label><input id="qr-subject" className="field" value={values.subject} onChange={(event) => update('subject', event.target.value)}/></div><div className="form-group"><label className="field-label" htmlFor="qr-email-body">Message (optional)</label><textarea id="qr-email-body" className="textarea" rows={3} value={values.body} onChange={(event) => update('body', event.target.value)}/></div></>}
      {(template === 'phone' || template === 'sms') && <><div className="form-group"><label className="field-label" htmlFor="qr-phone">Phone number</label><input id="qr-phone" className="field" type="tel" value={values.phone} onChange={(event) => update('phone', event.target.value)}/></div>{template === 'sms' && <div className="form-group"><label className="field-label" htmlFor="qr-sms-body">SMS text (optional)</label><textarea id="qr-sms-body" className="textarea" rows={3} value={values.body} onChange={(event) => update('body', event.target.value)}/></div>}</>}
      {template === 'vcard' && <><div className="form-group"><label className="field-label" htmlFor="vcard-name">Full name</label><input id="vcard-name" className="field" value={values.name} onChange={(event) => update('name', event.target.value)}/></div><div className="form-group"><label className="field-label" htmlFor="vcard-company">Company (optional)</label><input id="vcard-company" className="field" value={values.company} onChange={(event) => update('company', event.target.value)}/></div><div className="form-row"><div className="form-group"><label className="field-label" htmlFor="vcard-phone">Phone</label><input id="vcard-phone" className="field" value={values.phone} onChange={(event) => update('phone', event.target.value)}/></div><div className="form-group"><label className="field-label" htmlFor="vcard-email">Email</label><input id="vcard-email" className="field" value={values.email} onChange={(event) => update('email', event.target.value)}/></div></div></>}
    </div>
    <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="qr-template-foreground">Code colour</label><input id="qr-template-foreground" className="field" type="color" value={foreground} onChange={(event) => { setForeground(event.target.value); clearOutput(); }} style={{ height: 42, padding: 4 }}/></div><div className="form-group"><label className="field-label" htmlFor="qr-template-background">Background</label><input id="qr-template-background" className="field" type="color" value={background} onChange={(event) => { setBackground(event.target.value); clearOutput(); }} style={{ height: 42, padding: 4 }}/></div></div>
    <button className="primary-button" type="button" onClick={generate}>Generate template QR</button>
    {png && <div className="result-panel"><div className="qr-preview"><img src={png} alt={label + ' QR code'}/></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}><a className="secondary-button" href={png} download="minoak-template-qr.png"><Download size={14}/> PNG</a><a className="secondary-button" href={svg} download="minoak-template-qr.svg"><Download size={14}/> SVG</a></div></div>}
    {notice && <p className={'status-message ' + (notice.error ? 'error' : 'success')} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    <p className="privacy-note" style={{ marginTop: 16 }}>Network names, passwords and contact details are encoded on this device only. Check the content before sharing.</p>
  </div>;
}
