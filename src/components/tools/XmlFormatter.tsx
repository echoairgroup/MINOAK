import { useState } from 'react';
import { Copy, Download, FileCode2, Minimize2, WandSparkles } from 'lucide-react';
import { formatXml } from '../../lib/extra-tools';

const sample = '<?xml version="1.0"?><catalog><book id="bk101"><title>Clean Code</title><available>true</available></book><book id="bk102"><title>Working Effectively</title></book></catalog>';

export default function XmlFormatter() {
  const [input, setInput] = useState(sample);
  const [output, setOutput] = useState('');
  const [notice, setNotice] = useState('');

  function transform(mode: 'format' | 'minify') {
    try {
      const result = formatXml(input, mode === 'format' ? 2 : 0);
      setOutput(mode === 'minify' ? result.replace(/>\s+</gu, '><').trim() : result);
      setNotice('XML is well-formed.');
    } catch (error) {
      setOutput('');
      setNotice(error instanceof Error ? error.message : 'Could not parse this XML.');
    }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(output); setNotice('XML copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Make XML readable again.</h2><p>Parse XML, check that it is well-formed, indent its structure or remove formatting whitespace.</p></div><span className="tool-icon"><FileCode2 size={17}/></span></div>
    <div className="form-group" style={{ marginTop: 0 }}><label className="field-label" htmlFor="xml-input">XML source</label><textarea id="xml-input" className="textarea json-editor" rows={11} value={input} onChange={(event) => { setInput(event.target.value); setOutput(''); setNotice(''); }} spellCheck={false}/></div>
    <div className="markdown-actions"><button className="primary-button" type="button" onClick={() => transform('format')}><WandSparkles size={14}/> Format XML</button><button className="secondary-button" type="button" onClick={() => transform('minify')}><Minimize2 size={14}/> Minify XML</button></div>
    {notice && <p className={'status-message ' + (output ? 'success' : 'error')} role={output ? 'status' : 'alert'}>{notice}</p>}
    {output && <div className="result-panel"><div className="result-top"><strong>Formatted output</strong><span>{output.length.toLocaleString('en-US')} characters</span></div><pre className="json-output"><code>{output}</code></pre><div className="markdown-actions"><button className="primary-button" type="button" onClick={copy}><Copy size={14}/> Copy XML</button><a className="secondary-button" href={'data:application/xml;charset=utf-8,' + encodeURIComponent(output)} download="formatted.xml"><Download size={14}/> Download XML</a></div></div>}
    <p className="privacy-note">The browser's XML parser checks well-formedness before formatting. This is a formatter, not an XSD schema validator.</p>
  </div>;
}
