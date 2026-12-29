import { useMemo, useState } from 'react';
import { Download, Eye, FileText, Image as ImageIcon, Search, Video, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRACKS } from '../data/courses';
import { MediaResourceItem, MediaType, TrackName } from '../types';
import { SafeImage } from '../components/SafeImage';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

const MEDIA_TYPES: MediaType[] = ['PDF Notes', 'Diagram', 'Video Lesson', 'Study Guide', 'Image'];

function TypeIcon({ type }: { type: MediaType }) {
  if (type === 'Video Lesson') return <Video className="w-4 h-4 text-[#1D4ED8]" />;
  if (type === 'Image' || type === 'Diagram') return <ImageIcon className="w-4 h-4 text-[#1D4ED8]" />;
  return <FileText className="w-4 h-4 text-[#1D4ED8]" />;
}

export function LibraryPage() {
  const { library, t } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<MediaType | 'All'>('All');
  const [trackFilter, setTrackFilter] = useState<TrackName | 'All'>('All');
  const [previewItem, setPreviewItem] = useState<MediaResourceItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return library.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (trackFilter !== 'All' && item.track !== trackFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [library, search, typeFilter, trackFilter]);

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
            {t.library.pageTitle}
          </h1>
          <p className="text-[15.5px] text-slate-600 mt-2 leading-relaxed">
            {t.library.pageSubtitle}
          </p>
        </div>

        <SectionMediaGallery
          section="library"
          heading="Uploaded Study Materials & Media"
          subtitle="Photos, video lessons, PDFs, and documents uploaded directly by PROPORIX administrators."
          className="mb-10"
        />

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTypeFilter('All')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                typeFilter === 'All' ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.library.allTypes}
            </button>
            {MEDIA_TYPES.map((mt) => (
              <button
                key={mt}
                type="button"
                onClick={() => setTypeFilter(mt)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  typeFilter === mt ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setTrackFilter('All')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                trackFilter === 'All' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.courses.allTracks}
            </button>
            {TRACKS.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTrackFilter(tr)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  trackFilter === tr ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            No study materials match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                    <TypeIcon type={item.type} />
                    <span className="font-semibold text-[#0B1528]">{item.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.durationOrSize}</span>
                  </div>
                </div>
                <p className="text-xs font-semibold text-[#1D4ED8] mb-1.5">{item.track}</p>
                <h2 className="text-base font-bold text-[#0B1528] mb-2">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-5">
                  {item.description}
                </p>

                <div className="flex items-center gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {t.library.preview}
                  </button>
                  {item.downloadUrl ? (
                    <a
                      href={item.downloadUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.library.download}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const safeName = item.title
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '') || 'proporix-study-guide';
                        const body = [
                          `PROPORIX — ${item.title}`,
                          `Track: ${item.track} | Type: ${item.type} | ${item.durationOrSize}`,
                          '',
                          item.description,
                          '',
                          '----------------------------------------',
                          item.previewContent || 'Review this topic alongside your PROPORIX course modules.',
                          '',
                          'Learn. Build. Grow. — PROPORIX Academy',
                        ].join('\n');
                        const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${safeName}.txt`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.library.download}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {previewItem && (
          <div
            className="fixed inset-0 z-50 bg-[#071022]/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">
                    {previewItem.type} · {previewItem.track}
                  </p>
                  <h2 className="text-lg font-bold text-[#0B1528]">{previewItem.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-600">{previewItem.description}</p>
                {previewItem.type === 'Image' && previewItem.downloadUrl ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200">
                    <SafeImage
                      src={previewItem.downloadUrl}
                      alt={previewItem.title}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                ) : (
                  <pre className="p-4 rounded-xl bg-[#0B1528] text-slate-100 font-mono text-xs whitespace-pre-wrap leading-relaxed overflow-x-auto">
                    {previewItem.previewContent || 'Download or review the attached study guide.'}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
