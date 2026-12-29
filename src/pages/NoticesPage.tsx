import { FormEvent, useState } from 'react';
import { Bell, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NoticeCategory, NoticeItem } from '../types';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

const CATEGORIES: NoticeCategory[] = [
  'Platform Update',
  'New Course',
  'Lab Release',
  'Maintenance',
  'Event',
];

export function NoticesPage() {
  const { notices, isAdmin, saveNotice, deleteNotice, t } = useApp();
  const [filter, setFilter] = useState<NoticeCategory | 'All'>('All');

  // Admin inline text notice composer
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDate, setEditingDate] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('Platform Update');
  const [description, setDescription] = useState('');
  const [important, setImportant] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const visible = notices.filter(
    (n) => n.published && (filter === 'All' || n.category === filter),
  );

  const resetComposer = () => {
    setEditingId(null);
    setEditingDate('');
    setTitle('');
    setCategory('Platform Update');
    setDescription('');
    setImportant(false);
    setError('');
  };

  const openNewNotice = () => {
    resetComposer();
    setComposerOpen(true);
    setFeedback('');
  };

  const startEditNotice = (notice: NoticeItem) => {
    setEditingId(notice.id);
    setEditingDate(notice.date);
    setTitle(notice.title);
    setCategory(notice.category);
    setDescription(notice.description);
    setImportant(Boolean(notice.important));
    setError('');
    setFeedback('');
    setComposerOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle || !cleanDesc) {
      setError('Please enter both a notice title and text message.');
      return;
    }

    setSaving(true);
    setError('');
    setFeedback('');
    try {
      await saveNotice({
        id: editingId || `notice-${Date.now()}`,
        title: cleanTitle.slice(0, 160),
        category,
        date: editingId && editingDate ? editingDate : new Date().toISOString().slice(0, 10),
        description: cleanDesc.slice(0, 2000),
        important,
        published: true,
      });
      setFeedback(editingId ? 'Text notice updated.' : 'Text notice published to the Notice Board.');
      resetComposer();
      setComposerOpen(false);
    } catch {
      setError('Could not save notice. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    setFeedback('');
    try {
      await deleteNotice(id);
      if (editingId === id) {
        resetComposer();
        setComposerOpen(false);
      }
      setFeedback('Notice removed.');
    } catch {
      setError('Could not delete notice. Please try again.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
              {t.sections.noticeBoardTitle}
            </h1>
            <p className="text-[15.5px] text-slate-600 mt-2">
              {t.sections.noticeBoardSubtitle}
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => (composerOpen && !editingId ? setComposerOpen(false) : openNewNotice())}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
              >
                {composerOpen && !editingId ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    Close Text Form
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Post Text Notice
                  </>
                )}
              </button>
              <a
                href="#notice-attachments"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B1528] text-white text-xs font-semibold hover:bg-[#13223E] transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Media
              </a>
            </div>
          )}
        </div>

        {feedback && (
          <div className="mb-5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-lg flex items-center justify-between gap-3">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              aria-label="Dismiss message"
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {error && !composerOpen && (
          <div className="mb-5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}

        {/* Admin Text Notice Composer */}
        {isAdmin && composerOpen && (
          <form
            onSubmit={handleSubmit}
            className="mb-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1528]">
                  {editingId ? 'Edit Text Notice' : 'Post New Text Notice'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish text announcements directly to the Notice Board and Home page updates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetComposer();
                  setComposerOpen(false);
                }}
                aria-label="Close text notice form"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notice Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. New Python Quiz Live or Maintenance Schedule"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Notice Text / Message
                </label>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {description.length}/2000
                </span>
              </div>
              <textarea
                required
                rows={4}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write the full announcement text here (line breaks supported)..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={important}
                  onChange={(e) => setImportant(e.target.checked)}
                />
                Mark as Important Notice
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetComposer();
                    setComposerOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !title.trim() || !description.trim()}
                  className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </form>
        )}

        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-2 mb-6">
          <button
            type="button"
            onClick={() => setFilter('All')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              filter === 'All' ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Notices
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                filter === cat ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <Bell className="w-7 h-7 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0B1528]">No notices found</p>
            <p className="text-xs text-slate-500 mt-1">
              Official announcements published by administrators will appear here.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={openNewNotice}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Post first text notice
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((notice) => (
              <article
                key={notice.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0B1528]">{notice.category}</span>
                    <span aria-hidden="true">·</span>
                    <time className="tabular-nums">{notice.date}</time>
                    {notice.important && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#DC2626]">Important Notice</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1528]">{notice.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap break-words">
                    {notice.description}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditNotice(notice)}
                      aria-label={`Edit ${notice.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-blue-50 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(notice.id)}
                      aria-label={`Delete ${notice.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <div id="notice-attachments" className="scroll-mt-24">
          <SectionMediaGallery
            section="notices"
            heading="Notice Attachments & Circulars"
            subtitle="Official PDF circulars, event posters, photos, and video announcements."
            className="mt-10"
          />
        </div>
      </div>
    </div>
  );
}