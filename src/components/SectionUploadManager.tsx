import { DragEvent, FormEvent, useRef, useState } from 'react';
import { FileText, Film, Image as ImageIcon, Paperclip, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionUploadItem, UploadSection } from '../types';

export const UPLOAD_SECTIONS: { id: UploadSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'courses', label: 'Courses' },
  { id: 'hardware', label: 'Hardware Guide' },
  { id: 'compiler', label: 'Online Compiler' },
  { id: 'ai-lab', label: 'AI Lab' },
  { id: 'library', label: 'Study Library' },
  { id: 'notices', label: 'Notice Board' },
  { id: 'dashboard', label: 'Student Dashboard' },
  { id: 'help-desk', label: 'Help Desk' },
];

export const UPLOAD_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.m4v,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.json,.zip';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectFileCategory(filename: string): string {
  const lower = filename.toLowerCase();
  if (/\.(jpg|jpeg|png|webp|gif)$/.test(lower)) return 'Photo';
  if (/\.(mp4|webm|mov|m4v)$/.test(lower)) return 'Video';
  if (lower.endsWith('.pdf')) return 'PDF';
  return 'Document';
}

interface SectionUploadManagerProps {
  defaultSection?: UploadSection;
  defaultTargetId?: string;
  lockSection?: boolean;
  onUploaded?: (item: SectionUploadItem) => void;
  onCancel?: () => void;
}

export function SectionUploadManager({
  defaultSection = 'library',
  defaultTargetId = '',
  lockSection = false,
  onUploaded,
  onCancel,
}: SectionUploadManagerProps) {
  const { courses, hardware, uploadSectionFile } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const [section, setSection] = useState<UploadSection>(defaultSection);
  const [targetId, setTargetId] = useState<string>(defaultTargetId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePickFile = (picked: File | null) => {
    setError('');
    setSuccess('');
    if (!picked) {
      setFile(null);
      return;
    }
    if (picked.size > 50 * 1024 * 1024) {
      setError('File exceeds the 50 MB upload limit.');
      return;
    }
    setFile(picked);
    if (!title.trim()) {
      const cleanName = picked.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      setTitle(cleanName);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    handlePickFile(dropped);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a photo, video, PDF, or document to upload.');
      return;
    }
    setUploading(true);
    setError('');
    setSuccess('');

    const result = await uploadSectionFile({
      file,
      section,
      targetId: targetId || undefined,
      title: title.trim() || undefined,
      description: description.trim() || undefined,
    });
    setUploading(false);

    if (!result.ok || !result.item) {
      setError(result.error || 'Upload failed.');
      return;
    }

    setSuccess(`Uploaded "${result.item.title}" to ${UPLOAD_SECTIONS.find((s) => s.id === section)?.label || section}.`);
    setFile(null);
    setTitle('');
    setDescription('');
    if (inputRef.current) inputRef.current.value = '';
    onUploaded?.(result.item);
  };

  const category = file ? detectFileCategory(file.name) : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0B1528]">Upload Section Material</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Photos (JPG, PNG, WEBP, GIF), videos (MP4, WEBM, MOV), PDFs, and documents (DOCX, XLSX, PPTX, TXT, MD, CSV, ZIP) up to 50 MB.
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close upload form"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Drag & drop picker */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
          dragging
            ? 'border-[#1D4ED8] bg-blue-50/70'
            : file
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-slate-300 hover:border-[#1D4ED8] hover:bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={UPLOAD_ACCEPT}
          onChange={(e) => handlePickFile(e.target.files?.[0] || null)}
          className="hidden"
        />
        {file ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
            {category === 'Photo' && <ImageIcon className="w-5 h-5 text-emerald-700 shrink-0" />}
            {category === 'Video' && <Film className="w-5 h-5 text-emerald-700 shrink-0" />}
            {category === 'PDF' && <FileText className="w-5 h-5 text-emerald-700 shrink-0" />}
            {category === 'Document' && <Paperclip className="w-5 h-5 text-emerald-700 shrink-0" />}
            <div className="text-left min-w-0">
              <p className="font-semibold text-[#0B1528] truncate max-w-xs sm:max-w-md">{file.name}</p>
              <p className="text-xs text-slate-500">
                {category} · {formatBytes(file.size)} · Click to replace
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Upload className="w-6 h-6 text-[#1D4ED8] mx-auto" />
            <p className="text-sm font-semibold text-[#0B1528]">
              Drop a file here or click to browse
            </p>
            <p className="text-xs text-slate-500">
              Photos · Videos · PDFs · Study Documents
            </p>
          </div>
        )}
      </div>

      {/* Section + optional specific item */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Section
          </label>
          <select
            value={section}
            disabled={lockSection}
            onChange={(e) => {
              setSection(e.target.value as UploadSection);
              setTargetId('');
            }}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {UPLOAD_SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {section === 'courses' && !defaultTargetId && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course (Optional)
            </label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="">All Courses (Section-wide)</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {section === 'hardware' && !defaultTargetId && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hardware Component (Optional)
            </label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="">All Hardware Guides (Section-wide)</option>
              {hardware.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={section === 'courses' || section === 'hardware' ? 'sm:col-span-2' : ''}>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Title
          </label>
          <input
            type="text"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lecture 1 Slides, Circuit Diagram, Lab Demo Video"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Description (Optional)
        </label>
        <textarea
          rows={2}
          maxLength={800}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short note explaining what this material covers..."
          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}
      {success && (
        <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
          {success}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={uploading || !file}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Uploading...' : 'Upload Material'}
        </button>
      </div>
    </form>
  );
}
