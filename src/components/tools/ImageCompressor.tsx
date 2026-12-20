import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileImage, ImagePlus, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { getImageOutputDimensions, IMAGE_LIMITS } from '../../lib/tool-logic';

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';
const formatLabel: Record<OutputFormat, string> = { 'image/webp': 'WebP', 'image/jpeg': 'JPEG', 'image/png': 'PNG' };
const outputExt: Record<OutputFormat, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1_048_576).toFixed(2)} MB`;
}

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [maxWidth, setMaxWidth] = useState('');
  const [maxHeight, setMaxHeight] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [resultSize, setResultSize] = useState(0);
  const [sourceDimensions, setSourceDimensions] = useState<{ width: number; height: number } | null>(null);
  const [outputDimensions, setOutputDimensions] = useState<{ width: number; height: number } | null>(null);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionVersion = useRef(0);

  const savings = useMemo(() => {
    if (!file || file.size === 0 || resultSize <= 0) return null;
    return Math.round((1 - resultSize / file.size) * 100);
  }, [file, resultSize]);

  // Revoke each generated object URL when it is replaced or the component unmounts.
  useEffect(() => {
    if (!resultUrl) return;
    return () => URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  function invalidateResult() {
    setResultUrl('');
    setResultSize(0);
    setOutputDimensions(null);
  }

  function selectFile(next?: File) {
    if (!next) return;
    if (!next.type.startsWith('image/')) {
      setMessage('Choose an image file to continue.');
      return;
    }
    if (next.size > IMAGE_LIMITS.maxInputBytes) {
      setMessage('This first version supports images up to 30 MB.');
      return;
    }

    const version = ++selectionVersion.current;
    invalidateResult();
    setSourceDimensions(null);
    setFile(next);
    setMessage('');

    const objectUrl = URL.createObjectURL(next);
    const preview = new Image();
    const releasePreviewUrl = () => URL.revokeObjectURL(objectUrl);

    preview.onload = () => {
      releasePreviewUrl();
      if (selectionVersion.current === version) {
        setSourceDimensions({ width: preview.naturalWidth, height: preview.naturalHeight });
      }
    };
    preview.onerror = () => {
      releasePreviewUrl();
      if (selectionVersion.current === version) {
        setSourceDimensions(null);
        setMessage('The selected image could not be opened by this browser.');
      }
    };
    preview.src = objectUrl;
  }

  async function processImage() {
    if (!file) return;

    setWorking(true);
    setMessage('');
    let sourceUrl = '';

    try {
      sourceUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = sourceUrl;
      await image.decode();

      const { width, height } = getImageOutputDimensions(
        image.naturalWidth,
        image.naturalHeight,
        maxWidth,
        maxHeight,
      );

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not start the image processor.');

      if (format === 'image/jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(image, 0, 0, width, height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (value) => value
            ? resolve(value)
            : reject(new Error('The image could not be exported in that format.')),
          format,
          quality / 100,
        );
      });

      if (blob.type !== format) {
        throw new Error(`This browser could not export ${formatLabel[format]}. Try another output format.`);
      }

      setResultUrl(URL.createObjectURL(blob));
      setResultSize(blob.size);
      setOutputDimensions({ width, height });
    } catch (error) {
      setMessage(error instanceof Error
        ? error.message
        : 'Something went wrong while processing this image.');
    } finally {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setWorking(false);
    }
  }

  function changeFormat(value: OutputFormat) {
    setFormat(value);
    invalidateResult();
    setMessage('');
  }

  const downloadName = file
    ? `${file.name.replace(/\.[^.]+$/, '')}-minoak.${outputExt[format]}`
    : 'minoak-image';

  return <div>
    <div className="workspace-title">
      <div>
        <h2>Make the file lighter.</h2>
        <p>Compress, convert and resize an image in one place.</p>
      </div>
      <span className="tool-icon"><FileImage size={17}/></span>
    </div>

    {!file ? (
      <div
        className={`upload-zone ${dragging ? 'dragging' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files[0]);
        }}
      >
        <ImagePlus size={27}/>
        <strong>Drop an image here, or browse files</strong>
        <span>JPEG, PNG, WebP and other browser-readable images · Up to 30 MB</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(event) => {
            selectFile(event.target.files?.[0]);
            event.currentTarget.value = '';
          }}
          style={{ display: 'none' }}
        />
        <button className="secondary-button" type="button" onClick={() => inputRef.current?.click()}>
          Choose image
        </button>
      </div>
    ) : (
      <div className="result-panel" style={{ marginTop: 0 }}>
        <div className="result-top">
          <strong>{file.name}</strong>
          <button
            className="quiet-button"
            disabled={working}
            onClick={() => {
              selectionVersion.current += 1;
              setFile(null);
              setSourceDimensions(null);
              invalidateResult();
              setMessage('');
            }}
          >
            <X size={14}/> Remove
          </button>
        </div>
        <div className="stats-inline">
          <span>Original: <strong>{formatBytes(file.size)}</strong></span>
          <span>Original dimensions: <strong>{sourceDimensions ? `${sourceDimensions.width} × ${sourceDimensions.height}` : 'Reading…'}</strong></span>
        </div>
        {outputDimensions && (
          <div className="stats-inline">
            <span>Export dimensions: <strong>{outputDimensions.width} × {outputDimensions.height}</strong></span>
          </div>
        )}
        {resultUrl && <img className="result-image" src={resultUrl} alt="Processed image preview"/>}
      </div>
    )}

    {file && <>
      <div className="form-row">
        <div className="form-group">
          <label className="field-label" htmlFor="output-format">Output format</label>
          <select
            className="select"
            id="output-format"
            disabled={working}
            value={format}
            onChange={(event) => changeFormat(event.target.value as OutputFormat)}
          >
            <option value="image/webp">WebP · usually smallest</option>
            <option value="image/jpeg">JPEG · photographs</option>
            <option value="image/png">PNG · transparency</option>
          </select>
        </div>
        <div className="form-group">
          <label className="field-label" htmlFor="quality">Quality</label>
          <div className="range-line"><span>Smaller file</span><strong>{quality}%</strong></div>
          <input
            id="quality"
            type="range"
            min="30"
            max="100"
            value={quality}
            disabled={working || format === 'image/png'}
            onChange={(event) => {
              setQuality(Number(event.target.value));
              invalidateResult();
              setMessage('');
            }}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="field-label" htmlFor="max-width">Max width (optional)</label>
          <input
            id="max-width"
            className="field"
            type="number"
            disabled={working}
            min="1"
            max={IMAGE_LIMITS.maxDimensionInput}
            step="1"
            placeholder="Keep original"
            value={maxWidth}
            onChange={(event) => {
              setMaxWidth(event.target.value);
              invalidateResult();
              setMessage('');
            }}
          />
        </div>
        <div className="form-group">
          <label className="field-label" htmlFor="max-height">Max height (optional)</label>
          <input
            id="max-height"
            className="field"
            type="number"
            disabled={working}
            min="1"
            max={IMAGE_LIMITS.maxDimensionInput}
            step="1"
            placeholder="Keep original"
            value={maxHeight}
            onChange={(event) => {
              setMaxHeight(event.target.value);
              invalidateResult();
              setMessage('');
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, alignItems: 'center' }}>
        <button className="primary-button" onClick={processImage} disabled={working}>
          {working ? <RefreshCw size={14} className="spin"/> : <SlidersHorizontal size={14}/>}
          {working ? 'Processing…' : 'Process image'}
        </button>
        {resultUrl && (
          <a className="secondary-button" href={resultUrl} download={downloadName}>
            <Download size={14}/> Download {formatLabel[format]}
          </a>
        )}
      </div>

      {resultUrl && (
        <div className="result-panel" aria-live="polite">
          <div className="result-top">
            <strong>Ready to download</strong>
            <span className="result-success">
              {savings !== null && savings > 0
                ? `${savings}% smaller`
                : savings !== null && savings < 0
                  ? `${Math.abs(savings)}% larger`
                  : 'Same file size'}
            </span>
          </div>
          <div className="stats-inline">
            <span>Original: <strong>{formatBytes(file.size)}</strong></span>
            <span>New file: <strong>{formatBytes(resultSize)}</strong></span>
          </div>
        </div>
      )}
    </>}

    {message && <p className="status-message error" role="alert">{message}</p>}
  </div>;
}
