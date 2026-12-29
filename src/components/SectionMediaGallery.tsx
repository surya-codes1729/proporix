import { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionUploadItem, UploadKind, UploadSection } from '../types';
import { formatBytes, SectionUploadManager, UPLOAD_SECTIONS } from './SectionUploadManager';

export function UploadKindIcon({ kind, className = 'w-4 h-4' }: { kind: UploadKind; className?: string }) {
  if (kind === 'photo') return <ImageIcon className={className} />;
  if (kind === 'video') return <Film className={className} />;
  if (kind === 'pdf') return <FileText className={className} />;
  return <Paperclip className={className} />;
}

export function UploadKindLabel(kind: UploadKind): string {
  if (kind === 'photo') return 'Photo';
  if (kind === 'video') return 'Video';
  if (kind === 'pdf') return 'PDF';
  return 'Document';
}

interface SectionMediaGalleryProps {
  section: UploadSection;
  targetId?: string;
  heading?: string;
  subtitle?: string;
  className?: string;
}

export function SectionMediaGallery({
  section,
  targetId,
  heading,
  subtitle,
  className = '',
}: SectionMediaGalleryProps) {
  const { sectionUploads, isAdmin, deleteSectionFile } = useApp();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<SectionUploadItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<UploadKind | 'all'>('all');
  const [actionError, setActionError] = useState('');

  const sectionItems = useMemo(() => {
    return sectionUploads.filter((item) => {
      if (item.section !== section) return false;
      if (targetId) return item.targetId === targetId;
      return true;
    });
  }, [sectionUploads, section, targetId]);

  const visibleItems = useMemo(() => {
    if (filterKind === 'all') return sectionItems;
    return sectionItems.filter((item) => item.kind === filterKind);
  }, [sectionItems, filterKind]);

  const sectionLabel = UPLOAD_SECTIONS.find((s) => s.id === section)?.label || section;

  // For students/visitors, render nothing when no uploads exist for this section.
  if (sectionItems.length === 0 && !isAdmin) {
    return null;
  }

  const handleDelete = async (item: SectionUploadItem) => {
    setActionError('');
    setDeletingId(item.id);
    const res = await deleteSectionFile(item.id);
    setDeletingId(null);
    if (!res.ok) {
      setActionError(res.error || 'Could not remove file.');
    } else if (previewItem?.id === item.id) {
      setPreviewItem(null);
    }
  };

  return (
    <section className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1528] tracking-tight">
            {heading || `${sectionLabel} Materials & Media`}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {subtitle ||
              (sectionItems.length > 0
                ? 'Photos, videos, PDFs, and study documents published for this section.'
                : 'No materials uploaded for this section yet.')}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setUploadOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1528] text-white text-xs font-semibold hover:bg-[#13223E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {uploadOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {uploadOpen ? 'Close Uploader' : 'Upload Material'}
          </button>
        )}
      </div>

      {isAdmin && uploadOpen && (
        <SectionUploadManager
          defaultSection={section}
          defaultTargetId={targetId || ''}
          lockSection
          onUploaded={() => setUploadOpen(false)}
          onCancel={() => setUploadOpen(false)}
        />
      )}

      {actionError && (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
          {actionError}
        </p>
      )}

      {sectionItems.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'photo', 'video', 'pdf', 'document'] as const).map((k) => {
              const count =
                k === 'all'
                  ? sectionItems.length
                  : sectionItems.filter((item) => item.kind === k).length;
              if (k !== 'all' && count === 0) return null;
              const label = k === 'all' ? 'All' : `${UploadKindLabel(k)}s`;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterKind(k)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                    filterKind === k
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                {item.kind === 'photo' ? (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="block w-full aspect-[16/10] bg-slate-100 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform"
                    />
                  </button>
                ) : item.kind === 'video' ? (
                  <div className="relative aspect-[16/10] bg-[#0B1528] overflow-hidden">
                    <video
                      src={item.url}
                      preload="metadata"
                      className="w-full h-full object-cover opacity-85"
                      muted
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="absolute inset-0 flex items-center justify-center bg-[#0B1528]/40 hover:bg-[#0B1528]/25 text-white transition-colors cursor-pointer"
                      aria-label={`Play ${item.title}`}
                    >
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-xs font-semibold">
                        <Film className="w-3.5 h-3.5" />
                        Watch Video
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="px-5 pt-5 pb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8]">
                      <UploadKindIcon kind={item.kind} className="w-4 h-4" />
                      {UploadKindLabel(item.kind)}
                    </span>
                    <span className="tabular-nums">{formatBytes(item.sizeBytes)}</span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {(item.kind === 'photo' || item.kind === 'video') && (
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                        <UploadKindIcon kind={item.kind} className="w-3.5 h-3.5" />
                        {UploadKindLabel(item.kind)}
                      </span>
                      <span className="tabular-nums">{formatBytes(item.sizeBytes)}</span>
                    </div>
                  )}

                  <h3 className="text-sm font-bold text-[#0B1528] leading-snug mb-1.5">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-600 leading-relaxed mb-3 flex-1">
                      {item.description}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 font-mono truncate mt-auto mb-3">
                    {item.originalName}
                  </p>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    {(item.kind === 'photo' || item.kind === 'video' || item.kind === 'pdf') && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    )}
                    <a
                      href={item.downloadUrl}
                      download={item.originalName}
                      className={`${
                        item.kind === 'document' ? 'flex-1 justify-center' : ''
                      } inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                        aria-label={`Delete ${item.title}`}
                        title="Delete material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {isAdmin && sectionItems.length === 0 && !uploadOpen && (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <Upload className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span>
              Admin shortcut: upload photos, videos, PDFs, or documents directly to <strong>{sectionLabel}</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Add first file →
          </button>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-[#071022]/75 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {UploadKindLabel(previewItem.kind)} · {formatBytes(previewItem.sizeBytes)} · {previewItem.originalName}
                </p>
                <h3 className="text-base font-bold text-[#0B1528] truncate">{previewItem.title}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </a>
                <a
                  href={previewItem.downloadUrl}
                  download={previewItem.originalName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50">
              {previewItem.description && (
                <p className="text-sm text-slate-600 mb-4">{previewItem.description}</p>
              )}

              {previewItem.kind === 'photo' && (
                <img
                  src={previewItem.url}
                  alt={previewItem.title}
                  className="max-h-[65vh] w-auto mx-auto rounded-lg border border-slate-200 bg-white"
                />
              )}

              {previewItem.kind === 'video' && (
                <video
                  src={previewItem.url}
                  controls
                  autoPlay
                  className="w-full max-h-[65vh] rounded-lg bg-[#0B1528]"
                />
              )}

              {previewItem.kind === 'pdf' && (
                <iframe
                  src={previewItem.url}
                  title={previewItem.title}
                  className="w-full h-[65vh] rounded-lg border border-slate-200 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
