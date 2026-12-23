import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileDown,
  FileUp,
  FolderOpen,
  Share2,
  Trash2,
  X,
  Check,
  Edit3,
} from 'lucide-react';
import type { Language, ProjectDocument, StoredProjectMeta } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';
import { pagesOf, totalDuration } from '../engine/pages';
import { studioCopy, exportCopy } from '../i18n/studio';
import { StudioDialog } from './StudioDialog';
import { CardPreview } from './PageStrip';
import {
  detectExportCapabilities,
  downloadBlob,
  exportAnimatedGif,
  exportPrintablePdf,
  exportStaticImage,
  exportImageSet,
  exportVideoClip,
  shareBlobIfSupported,
  type ExportFormat,
} from '../export/exportEngine';

interface ExportModalProps {
  lang: Language;
  doc: ProjectDocument;
  onClose: () => void;
  onExportSuccess?: (format: ExportFormat, filename: string) => void;
}

export function ExportModal({ lang, doc, onClose, onExportSuccess }: ExportModalProps) {
  const t = TRANSLATIONS[lang];
  const caps = detectExportCapabilities();
  const labels = studioCopy[lang];
  const pages = pagesOf(doc);
  const [whole, setWhole] = useState(pages.length > 1);
  const output = whole ? doc : pages[doc.pageIndex ?? 0];
  const total = totalDuration(pages);


  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState<number>(2);
  const [quality, setQuality] = useState<number>(0.92);
  const [transparentBg, setTransparentBg] = useState(false);
  const [duration, setDuration] = useState<3 | 5 | 10 | 15 | 30>(doc.duration);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{ blob: Blob; filename: string; sizeKb: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fields = doc.items.filter(item => item.type === 'text' && item.visible && !item.locked);
  const [field, setField] = useState('');
  const [lines, setLines] = useState('');
  const messages = lines.split('\n').map(s => s.trim()).filter(Boolean);
  const invalidSeries = format === 'pdf' && !!field && (!messages.length || messages.length > 30);
  const out = exportCopy[lang];
  useEffect(() => () => abortRef.current?.abort(), []);

  const safeBaseName = (doc.name || 'gureworld-postal')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-|-$/g, '') || 'gureworld-postal';

  const handleStartExport = async () => {
    setErrorMsg(null);
    setLastResult(null);
    setExporting(true);
    setProgress(5);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let blob: Blob;
      const ext = whole && (format === 'png' || format === 'jpeg') ? 'zip' : format;
      const seconds = whole ? total : duration;

      if (format === 'png' || format === 'jpeg') {
        const settings = { format, scale, quality, transparentBg, timeSec: 0 } as const;
        blob = whole ? await exportImageSet(doc, settings, controller.signal, setProgress)
          : await exportStaticImage(output, settings);
        setProgress(100);
      } else if (format === 'pdf') {
        blob = await exportPrintablePdf(output, 0, field ? {
          field, messages, signal: controller.signal, progress: setProgress,
        } : undefined, { signal: controller.signal, progress: setProgress });
        setProgress(100);
      } else if (format === 'gif') {
        blob = await exportAnimatedGif(output, {
          duration: seconds,
          fps: 10,
          maxWidth: scale >= 2 ? 720 : 540,
          onProgress: setProgress,
          signal: controller.signal,
        });
      } else {
        blob = await exportVideoClip(output, {
          format,
          duration: seconds,
          fps: 24,
          scale: Math.min(1.5, scale === 1 ? 0.75 : 1),
          includeAudio,
          onProgress: setProgress,
          signal: controller.signal,
        });
      }

      controller.signal.throwIfAborted();
      const suffix = !whole && pages.length > 1 ? `-${(doc.pageIndex ?? 0) + 1}` : '';
      const filename = `${safeBaseName}${suffix}.${ext}`;
      downloadBlob(blob, filename);
      setLastResult({ blob, filename, sizeKb: Math.max(1, Math.round(blob.size / 1024)) });
      onExportSuccess?.(format, filename);
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setErrorMsg(err instanceof Error ? err.message : 'Error al exportar.');
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleShare = async () => {
    if (!lastResult) return;
    if (!await shareBlobIfSupported(lastResult.blob, lastResult.filename, doc.name)) {
      setErrorMsg({ es: 'No se ha compartido. Puedes enviar el archivo descargado.', eu: 'Ez da partekatu. Bidali deskargatutako fitxategia.', en: 'Not shared. You can send the downloaded file.' }[lang]);
    }
  };

  const formatCards: Array<{ id: ExportFormat; label: string; desc: string; disabled?: boolean }> = [
    { id: 'png', label: 'PNG', desc: out.png },
    { id: 'jpeg', label: 'JPEG', desc: out.jpeg },
    { id: 'gif', label: out.gif, desc: out.silent },
    { id: 'webm', label: out.video + ' WebM', desc: caps.canWebm ? out.sound : out.unsupported, disabled: !caps.canWebm },
    { id: 'mp4', label: out.video + ' MP4', desc: caps.canMp4 ? out.sound : out.unsupported, disabled: !caps.canMp4 },
    { id: 'pdf', label: out.pdf, desc: out.print },
  ];

  const isAnimated = format === 'gif' || format === 'webm' || format === 'mp4';

  return (
    <StudioDialog title={t.exportTitle} onClose={onClose} className="export-window">
      <div
        className="w-full max-w-xl max-h-[92dvh] rounded-2xl border shadow-2xl overflow-y-auto"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="px-5 py-4 flex items-center justify-between border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 className="font-display text-lg font-semibold">{t.exportTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="p-1.5 rounded-lg hover:bg-black/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5" onChange={() => setLastResult(null)}>
          <div className="export-summary">
            <CardPreview doc={whole ? pages[0] : doc} />
            <div>
              <strong>{doc.name}</strong>
              {pages.length > 1 && <select aria-label={labels.pages} value={Number(whole)} disabled={exporting}
                onChange={e => { setWhole(e.target.value === '1'); setLastResult(null); }}>
                <option value="1">{labels.all} ({pages.length})</option>
                <option value="0">{labels.current} ({(doc.pageIndex ?? 0) + 1})</option>
              </select>}
              <small>{isAnimated ? (whole ? total : duration) + ' s' : format === 'pdf'
                ? 'A5 · ' + ((whole ? pages.length : 1) * (field ? messages.length : 1)) + ' ' + out.pages
                : (whole ? 'ZIP · ' : '') + doc.width * scale + ' × ' + doc.height * scale + ' px'}</small>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {formatCards.map((fc) => (
              <button
                key={fc.id}
                type="button"
                disabled={fc.disabled || exporting}
                aria-pressed={format === fc.id}
                onClick={() => {
                  setFormat(fc.id);
                  setLastResult(null);
                  setErrorMsg(null);
                  if (['gif', 'webm', 'mp4'].includes(fc.id)) setScale(Math.min(scale, 2));
                }}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  format === fc.id
                    ? 'border-[#C9A24D] bg-[#C9A24D]/15'
                    : 'border-transparent bg-black/5 hover:bg-black/10'
                } ${fc.disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
              >
                <div className="text-xs font-bold">{fc.label}</div>
                <div className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {fc.desc}
                </div>
              </button>
            ))}
          </div>

          {format === 'pdf' && fields.length > 0 && (
            <div className="space-y-3 text-sm">
              <label className="block font-semibold">{out.series}
                <select value={field} disabled={exporting} onChange={event => {
                  setField(event.target.value);
                  setLastResult(null);
                }} className="block mt-2 w-full border rounded-lg p-2 font-normal bg-transparent">
                  <option value="">{out.single}</option>
                  {fields.map((item, index) => <option key={item.id} value={item.id}>
                    {index + 1} · {item.type === 'text' ? item.text : item.name}
                  </option>)}
                </select>
              </label>
              {field && <label className="block">{out.hint}
                <textarea rows={4} disabled={exporting} value={lines} placeholder={'Ane\nMikel\nAmaya'}
                  onChange={event => { setLines(event.target.value); setLastResult(null); }}
                  className="block mt-2 mb-1 w-full border rounded-lg p-2 bg-transparent" />
                <span aria-live="polite" className={invalidSeries ? 'text-red-600' : ''}>
                  {messages.length} / 30 {out.copies}
                </span>
              </label>}
            </div>
          )}

          {format !== 'pdf' && <div className="grid grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-semibold block">{out.size}</span>
              <select
                value={scale}
                disabled={exporting}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <option value={1}>{format === 'gif' ? '540 px' : isAnimated ? '75%' : `1× (${doc.width}×${doc.height})`}</option>
                <option value={2}>{format === 'gif' ? '720 px' : isAnimated ? '100%' : `2× (${doc.width * 2}×${doc.height * 2})`}</option>
                {!isAnimated && <option value={3}>3× ({doc.width * 3}×{doc.height * 3})</option>}
              </select>
            </label>

            {isAnimated ? (whole ? <p>{labels.all} · {total}s</p> :
              <label className="space-y-1.5">
                <span className="font-semibold block">{out.duration}</span>
                <select
                  value={duration}
                  disabled={exporting}
                  onChange={(e) => setDuration(Number(e.target.value) as 3 | 5 | 10 | 15 | 30)}
                  className="w-full px-2.5 py-2 rounded-lg border bg-transparent font-mono-tabular"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <option value={3}>3 s</option>
                  <option value={5}>5 s</option>
                  <option value={10}>10 s</option>
                  <option value={15}>15 s</option>
                  <option value={30}>30 s</option>
                </select>
              </label>
            ) : format === 'jpeg' && (
              <label className="space-y-1.5">
                <span className="font-semibold block">{out.quality} ({Math.round(quality * 100)}%)</span>
                <input
                  type="range"
                  disabled={exporting}
                  min={60}
                  max={100}
                  value={Math.round(quality * 100)}
                  onChange={(e) => setQuality(Number(e.target.value) / 100)}
                  className="w-full studio-range mt-2"
                />
              </label>
            )}
          </div>}

          {format === 'png' && (
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">{out.clear}</span>
              <input
                type="checkbox"
                disabled={exporting}
                checked={transparentBg}
                onChange={(e) => setTransparentBg(e.target.checked)}
                className="accent-[#C9A24D] w-4 h-4"
              />
            </label>
          )}

          {(format === 'webm' || format === 'mp4') && (
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">{out.soundtrack}</span>
              <input
                type="checkbox"
                disabled={exporting}
                checked={includeAudio}
                onChange={(e) => setIncludeAudio(e.target.checked)}
                className="accent-[#C9A24D] w-4 h-4"
              />
            </label>
          )}

          {/* Real Progress Bar */}
          {exporting && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>{t.exportRendering}</span>
                <span className="font-mono-tabular">{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-black/15 overflow-hidden">
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${progress}%`, backgroundColor: '#C9A24D' }}
                />
              </div>
            </div>
          )}

          {errorMsg && <div className="text-xs text-red-600 font-medium">{errorMsg}</div>}

          {lastResult && !exporting && (
            <div
              className="p-3 rounded-xl border flex items-center justify-between gap-3 text-xs"
              style={{ backgroundColor: 'var(--accent-gold-soft)', borderColor: '#C9A24D' }}
              data-testid="export-success-banner"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Check className="w-4 h-4 shrink-0 text-emerald-700" />
                <span className="truncate font-medium">
                  {out.done} · {lastResult.filename} ({lastResult.sizeKb} KB)
                </span>
              </div>
              {caps.canShareFiles && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0E2F24] text-white font-semibold shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {t.exportShare}
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {exporting ? (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white"
              >
                {t.exportCancel}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-black/5 hover:bg-black/10"
                >
                  {labels.close}
                </button>
                <button
                  type="button"
                  disabled={invalidSeries}
                  onClick={handleStartExport}
                  className="disabled:opacity-50 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-md"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Download className="w-4 h-4" />
                  {t.exportDownload}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </StudioDialog>
  );
}

// ==================================================
// 3. MY PROJECTS MODAL (IndexedDB + JSON Import/Export)
// ==================================================

interface ProjectsModalProps {
  lang: Language;
  projects: StoredProjectMeta[];
  currentProjectId: string;
  onClose: () => void;
  onOpenProject: (id: string) => void;
  onDuplicateProject: (id: string) => void;
  onRenameProject: (id: string, name: string) => void;
  onDeleteProject: (id: string) => void;
  onExportProject: (id: string) => Promise<void>;
  onImportProjectJson: (jsonText: string) => Promise<void>;
}

export function ProjectsModal({
  lang,
  projects,
  currentProjectId,
  onClose,
  onOpenProject,
  onDuplicateProject,
  onRenameProject,
  onDeleteProject,
  onExportProject,
  onImportProjectJson,
}: ProjectsModalProps) {
  const t = TRANSLATIONS[lang];
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const labels = studioCopy[lang];
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const matches = projects.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()));
  if (sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name, lang));
  const [fileError, setFileError] = useState(false);
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setFileError(false);
      await onImportProjectJson(await file.text());
    } catch { setFileError(true); }
  };

  return (
    <StudioDialog title={t.projectsTitle} onClose={onClose} className="projects-window">
      <div
        className="w-full max-w-3xl max-h-[85vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="px-4 py-4 flex flex-wrap items-center justify-between gap-2 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-[#C9A24D]" />
            <h2 className="font-display text-lg font-semibold">{t.projectsTitle}</h2>
          </div>

          <div className="flex items-center gap-2">
            <input ref={fileRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/5 hover:bg-black/10"
            >
              <FileUp className="w-3.5 h-3.5" />
              {t.importProject}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              className="p-1.5 rounded-lg hover:bg-black/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!!projects.length && <div className="project-search">
          <input type="search" aria-label={labels.search} placeholder={labels.search} value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label={labels.sort} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="recent">{labels.latest}</option><option value="name">{labels.name}</option>
          </select>
        </div>}
        {fileError && <p role="alert" className="px-5 py-3 text-red-600">
          {{ es: 'Revisa el archivo de la postal y vuelve a intentarlo.', eu: 'Egiaztatu fitxategia eta saiatu berriro.', en: 'Check the project file and try again.' }[lang]}
        </p>}
        <div className="flex-1 overflow-y-auto p-5">
          {!!projects.length && !matches.length && <p role="status">0 {labels.results}</p>}
          {projects.length === 0 ? (
            <div className="py-16 text-center text-sm opacity-65">{t.projectsEmpty}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-xl border overflow-hidden flex flex-col ${
                    p.id === currentProjectId ? 'ring-2 ring-[#C9A24D]' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-panel-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(p.id)}
                    className="aspect-[4/3] w-full bg-[#0E2F24] overflow-hidden relative"
                  >
                    {p.thumbnailDataUrl ? (
                      <img src={p.thumbnailDataUrl} alt={p.name} className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-white/60">
                        {p.name}
                      </div>
                    )}
                  </button>
                  <div className="p-3 space-y-2">
                    {editingId === p.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          onRenameProject(p.id, editVal);
                          setEditingId(null);
                        }}
                        className="flex gap-1"
                      >
                        <input
                          type="text"
                          value={editVal}
                          onChange={(e) => setEditVal(e.target.value)}
                          autoFocus
                          className="flex-1 px-2 py-1 text-xs rounded border bg-transparent"
                          style={{ borderColor: 'var(--border-strong)' }}
                        />
                        <button type="submit" className="px-2 py-1 text-xs rounded bg-[#C9A24D] text-[#0E2F24] font-semibold">
                          OK
                        </button>
                      </form>
                    ) : (
                      <div className="text-sm font-semibold truncate">{p.name}</div>
                    )}
                    <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                      {new Date(p.updatedAt).toLocaleDateString()} · {p.width}×{p.height} · {p.pageCount} {p.pageCount === 1 ? labels.page : labels.pages}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <button
                        type="button"
                        onClick={() => onOpenProject(p.id)}
                        className="text-xs font-semibold text-[#C9A24D] hover:underline"
                      >
                        {t.open}
                      </button>
                      <div className="flex items-center gap-1">
                        <button type="button" className="p-1 rounded hover:bg-black/10"
                          title={t.exportProjectJson} aria-label={`${t.exportProjectJson} · ${p.name}`}
                          onClick={async () => {
                            setFileError(false);
                            try { await onExportProject(p.id); } catch { setFileError(true); }
                          }}>
                          <FileDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p.id);
                            setEditVal(p.name);
                          }}
                          aria-label={`Renombrar ${p.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(p.id)}
                          aria-label={`Duplicar ${p.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`${t.delete} · ${p.name}?`)) onDeleteProject(p.id);
                          }}
                          aria-label={`Eliminar ${p.name}`}
                          className="p-1 rounded text-red-600 hover:bg-red-500/15"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudioDialog>
  );
}
