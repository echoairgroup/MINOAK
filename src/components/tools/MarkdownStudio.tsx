import { Fragment, useState } from 'react';
import { Copy, Download, Eye, FileText } from 'lucide-react';

const example = '# A useful heading\n\nWrite **bold text**, *emphasis* and inline code.\n\n- A clear first point\n- Another useful point\n\n> A short quotation or note.\n\n## A second section\n\nKeep paragraphs short and links descriptive.';

function inline(text: string) {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]*\*|\[[^\]]+\]\([^)]+\))/gu;
  return text.split(pattern).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/u);
    if (link) {
      try {
        const url = new URL(link[2]);
        if (url.protocol === 'https:' || url.protocol === 'http:') return <a key={index} href={url.href} target="_blank" rel="noreferrer">{link[1]}</a>;
      } catch { /* Unsafe or incomplete links remain plain text. */ }
      return link[1];
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function renderMarkdown(markdown: string) {
  const lines = markdown.replace(/\r\n?/gu, '\n').split('\n');
  const blocks: Array<{ type: string; value: string; key: number }> = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let listType = '';
  let code: string[] = [];
  let inCode = false;
  const fence = String.fromCharCode(96).repeat(3);

  function flushParagraph() { if (paragraph.length) { blocks.push({ type: 'p', value: paragraph.join(' '), key: blocks.length }); paragraph = []; } }
  function flushList() { if (list.length) { blocks.push({ type: listType, value: list.join('\n'), key: blocks.length }); list = []; listType = ''; } }

  for (const [index, line] of lines.entries()) {
    if (line.trim().startsWith(fence)) {
      flushParagraph(); flushList();
      if (inCode) { blocks.push({ type: 'pre', value: code.join('\n'), key: blocks.length }); code = []; inCode = false; }
      else inCode = true;
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/u);
    if (heading) { flushParagraph(); flushList(); blocks.push({ type: 'h' + heading[1].length, value: heading[2], key: index }); continue; }
    if (/^\s*[-*+]\s+/u.test(line)) { flushParagraph(); if (listType && listType !== 'ul') flushList(); listType = 'ul'; list.push(line.replace(/^\s*[-*+]\s+/u, '')); continue; }
    if (/^\s*\d+\.\s+/u.test(line)) { flushParagraph(); if (listType && listType !== 'ol') flushList(); listType = 'ol'; list.push(line.replace(/^\s*\d+\.\s+/u, '')); continue; }
    if (/^>\s?/u.test(line)) { flushParagraph(); flushList(); blocks.push({ type: 'quote', value: line.replace(/^>\s?/u, ''), key: index }); continue; }
    if (/^---+$|^\*\*\*+$/u.test(line.trim())) { flushParagraph(); flushList(); blocks.push({ type: 'hr', value: '', key: index }); continue; }
    flushList(); paragraph.push(line.trim());
  }
  flushParagraph(); flushList();
  if (inCode) blocks.push({ type: 'pre', value: code.join('\n'), key: blocks.length });
  return blocks.map((block) => {
    if (block.type === 'ul' || block.type === 'ol') {
      const Tag = block.type;
      return <Tag key={block.key}>{block.value.split('\n').map((item, index) => <li key={index}>{inline(item)}</li>)}</Tag>;
    }
    if (block.type === 'quote') return <blockquote key={block.key}>{inline(block.value)}</blockquote>;
    if (block.type === 'pre') return <pre key={block.key}><code>{block.value}</code></pre>;
    if (block.type === 'hr') return <hr key={block.key}/>;
    if (block.type === 'h1') return <h1 key={block.key}>{inline(block.value)}</h1>;
    if (block.type === 'h2') return <h2 key={block.key}>{inline(block.value)}</h2>;
    if (block.type === 'h3') return <h3 key={block.key}>{inline(block.value)}</h3>;
    if (block.type === 'h4') return <h4 key={block.key}>{inline(block.value)}</h4>;
    if (block.type === 'h5') return <h5 key={block.key}>{inline(block.value)}</h5>;
    if (block.type === 'h6') return <h6 key={block.key}>{inline(block.value)}</h6>;
    return <p key={block.key}>{inline(block.value)}</p>;
  });
}

export default function MarkdownStudio() {
  const [markdown, setMarkdown] = useState(example);
  const [notice, setNotice] = useState('');

  async function copy() {
    try { await navigator.clipboard.writeText(markdown); setNotice('Markdown copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Write on one side. Preview on the other.</h2><p>A lightweight Markdown editor for notes, readme files, documentation and clear formatted text.</p></div><span className="tool-icon"><FileText size={17}/></span></div>
    <div className="markdown-workspace">
      <section className="markdown-editor"><div className="markdown-pane-title">MARKDOWN</div><textarea className="textarea" aria-label="Markdown source" value={markdown} onChange={(event) => setMarkdown(event.target.value)} spellCheck={false}/></section>
      <section className="markdown-preview"><div className="markdown-pane-title"><Eye size={12}/> PREVIEW</div><article className="markdown-content">{renderMarkdown(markdown)}</article></section>
    </div>
    <div className="markdown-actions"><button className="primary-button" type="button" onClick={copy}><Copy size={14}/> Copy Markdown</button><a className="secondary-button" href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown)} download="minoak-document.md"><Download size={14}/> Download .md</a><button className="quiet-button" type="button" onClick={() => { setMarkdown(example); setNotice('Example restored.'); }}>Restore example</button></div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">Preview links are limited to HTTP and HTTPS. HTML is rendered as text rather than executed, and the document stays in your browser.</p>
  </div>;
}
