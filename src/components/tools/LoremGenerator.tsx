import { useState } from 'react';
import { Copy, FileText, RefreshCw } from 'lucide-react';

const words = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure dolor reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

function makeSentence(length: number, offset: number) {
  const parts = Array.from({ length }, (_unused, index) => words[(index + offset) % words.length]);
  return parts.join(' ').replace(/^./u, (character) => character.toUpperCase()) + '.';
}

export default function LoremGenerator() {
  const [paragraphs, setParagraphs] = useState(3);
  const [sentences, setSentences] = useState(4);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState(() => Array.from({ length: 3 }, (_unused, index) => makeSentence(9 + index, index * 6)).join(' '));
  const [notice, setNotice] = useState('');

  function generate() {
    const result = Array.from({ length: paragraphs }, (_unused, paragraphIndex) =>
      Array.from({ length: sentences }, (_sentence, sentenceIndex) =>
        makeSentence(7 + ((paragraphIndex * 3 + sentenceIndex * 5) % 9), (paragraphIndex * 17 + sentenceIndex * 11) % words.length),
      ).join(' '),
    );
    if (startWithLorem && result[0]) result[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + result[0].replace(/^Lorem ipsum dolor sit amet consectetur adipiscing elit\.\s*/u, '');
    setOutput(result.join('\n\n'));
    setNotice('Placeholder text generated. This is dummy content, not factual copy.');
  }

  async function copy() {
    try { await navigator.clipboard.writeText(output); setNotice('Placeholder text copied.'); }
    catch { setNotice('Clipboard access is unavailable in this browser.'); }
  }

  return <div>
    <div className="workspace-title"><div><h2>Fill a layout without writing filler.</h2><p>Generate placeholder paragraphs for designs, mock-ups and prototypes.</p></div><span className="tool-icon"><FileText size={17}/></span></div>
    <div className="form-row"><div className="form-group"><label className="field-label" htmlFor="lorem-paragraphs">Paragraphs</label><input className="field" type="number" id="lorem-paragraphs" min="1" max="20" value={paragraphs} onChange={(event) => setParagraphs(Math.max(1, Math.min(20, Number(event.target.value) || 1)))}/></div><div className="form-group"><label className="field-label" htmlFor="lorem-sentences">Sentences per paragraph</label><input className="field" type="number" id="lorem-sentences" min="1" max="12" value={sentences} onChange={(event) => setSentences(Math.max(1, Math.min(12, Number(event.target.value) || 1)))}/></div></div>
    <label className="form-checkbox"><input type="checkbox" checked={startWithLorem} onChange={(event) => setStartWithLorem(event.target.checked)}/> Start with “Lorem ipsum dolor sit amet”</label>
    <button className="primary-button" type="button" onClick={generate}><RefreshCw size={14}/> Generate placeholder text</button>
    <div className="result-panel"><div className="result-top"><strong>Generated text</strong><span>{output.trim().split(/\s+/u).length} words</span></div><textarea className="textarea lorem-output" rows={12} value={output} onChange={(event) => setOutput(event.target.value)}/><button className="secondary-button" type="button" onClick={copy}><Copy size={14}/> Copy text</button></div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <p className="privacy-note">Use generated text as clearly labelled placeholder content only. Replace it with accurate writing before publishing.</p>
  </div>;
}
