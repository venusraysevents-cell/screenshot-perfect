import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { ArrowRight, Check, Download, ImagePlus, LoaderCircle, LockKeyhole, RotateCcw, Sparkles, Upload, X } from 'lucide-react';
import { downloadPng, isWebhookConfigured, removeBackground, validateImage } from '@/services/backgroundRemoval';

export function UploadWorkspace() {
  const hydrated = useHydrated();
  const input = useRef<HTMLInputElement>(null);
  const active = useRef<AbortController | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    if (!result) { setResultUrl(''); return; }
    const url = URL.createObjectURL(result);
    setResultUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);
  useEffect(() => () => active.current?.abort(), []);
  function select(files: FileList | null) {
    if (busy || !files?.length) return;
    if (files.length > 1) { setError('Please upload one image at a time.'); return; }
    const selected = files[0];
    if (!selected) return;
    const message = validateImage(selected);
    if (message) { setError(message); return; }
    setError(''); setResult(null); setFile(selected);
  }
  function reset() {
    setFile(null); setResult(null); setError('');
    if (input.current) input.current.value = '';
  }
  async function process() {
    if (!file || active.current) return;
    const controller = new AbortController();
    active.current = controller; setBusy(true); setError('');
    try { setResult(await removeBackground(file, { signal: controller.signal })); }
    catch (err) { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.'); }
    finally { active.current = null; setBusy(false); }
  }
  return <section id="workspace" className="workspace-section scroll-mt-8" aria-labelledby="workspace-title">
    <div className="section-kicker"><Sparkles size={15} /> YOUR NEXT GREAT IMAGE STARTS HERE</div>
    <h2 id="workspace-title">A clean cut. In a single click.</h2>
    <p className="section-description">Less editing. More creating. Let AI do the heavy lifting.</p>
    <div className="workspace-card" aria-busy={busy}>
      <div className="workspace-top"><span><span className="small-icon"><ImagePlus size={17}/></span> Background remover</span><span className="workspace-tag"><span/> AI-powered</span></div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Choose an image" className="sr-only" disabled={busy} onChange={e => select(e.target.files)} />
      {result ? <div className="result-workspace">
        <div className="result-heading"><span><Check size={18}/> Your image, without the distractions.</span><span className="workspace-tag">PNG ready</span></div>
        <div className="comparison-grid">
          <figure><div className="result-image">{preview && <img src={preview} alt="Original uploaded image"/>}<span className="image-label">Before</span></div><figcaption>Original image</figcaption></figure>
          <figure><div className="result-image checkerboard">{resultUrl && <img src={resultUrl} alt="Image with its background removed"/>}<span className="image-label">After</span></div><figcaption>Transparent background</figcaption></figure>
        </div>
        <div className="result-actions"><button className="primary-button" onClick={() => downloadPng(result, file?.name ?? 'image')}><Download size={18}/> Download PNG</button><button className="secondary-button" onClick={reset}><RotateCcw size={17}/> Process Another Image</button></div>
      </div> : file ? <div className="selected-workspace">
        <div className="selected-preview checkerboard">{preview && <img src={preview} alt="Selected image preview"/>}{!busy && <button className="clear-button" aria-label="Clear image" onClick={reset}><X size={18}/></button>}</div>
        <p className="file-name">{file.name}<span>{(file.size / 1024 / 1024).toFixed(2)} MB</span></p>
        <button className="primary-button" disabled={busy || !hydrated} onClick={process}>{busy ? <><LoaderCircle size={18} className="loading-spin"/> AI is removing your background...</> : <><Sparkles size={18}/> Remove Background <ArrowRight size={17}/></>}</button>
        {busy && <p className="processing-note" role="status">Perfecting the details. Please keep this page open.</p>}
      </div> : <div className={`drop-zone ${dragging ? 'is-dragging' : ''}`} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); select(e.dataTransfer.files); }}>
        <div className="upload-icon"><Upload size={29} strokeWidth={1.6}/><span><Sparkles size={12}/></span></div>
        <h3>Drop your image here</h3><p>or choose a file to get started</p>
        <button className="primary-button" disabled={!hydrated} onClick={() => input.current?.click()}><Upload size={17}/> Upload Image <ArrowRight size={16}/></button>
        <span className="format-note">PNG, JPG, JPEG or WebP <span>·</span> Up to 10 MB</span>
      </div>}
      {error && <div role="alert" className="workspace-alert">{error}</div>}
      {hydrated && !isWebhookConfigured() && <p className="configuration-note"><span className="status-dot"/> Processing is not connected yet. Your image can be previewed; removal requires the n8n webhook.</p>}
      <div className="workspace-bottom"><span><LockKeyhole size={13}/> Your images stay yours.</span><span>No sign-up required <Check size={14}/></span></div>
    </div>
    <div className="workspace-reassurance"><span><Check size={15}/> Crisp, clean edges</span><span><Check size={15}/> Transparent PNG</span><span><Check size={15}/> Original resolution</span></div>
  </section>;
}
