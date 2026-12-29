import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Box, BookOpen, MessageSquare, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HARDWARE_CATEGORIES } from '../data/hardware';
import { HardwareCategory } from '../types';
import { SafeImage } from '../components/SafeImage';
import { Hardware3DLab } from '../components/Hardware3DLab';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

export function HardwarePage() {
  const { hardware, courses, navigate, openTutor, t, selectedHardwareId } = useApp();
  const [category, setCategory] = useState<HardwareCategory | 'All'>('All');
  const [activeId, setActiveId] = useState<string | null>(selectedHardwareId);
  const [viewMode, setViewMode] = useState<'guide' | '3d'>('guide');

  useEffect(() => {
    if (selectedHardwareId) setActiveId(selectedHardwareId);
  }, [selectedHardwareId]);

  const filtered = useMemo(() => {
    if (category === 'All') return hardware;
    return hardware.filter((h) => h.category === category);
  }, [hardware, category]);

  const activeComponent = useMemo(
    () => hardware.find((h) => h.id === activeId) || null,
    [hardware, activeId],
  );

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
              {t.hardware.pageTitle}
            </h1>
            <p className="text-[15.5px] text-slate-600 mt-2 leading-relaxed">
              {t.hardware.pageSubtitle}
            </p>
          </div>

          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('guide')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                viewMode === 'guide' ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Guide
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                viewMode === '3d' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Workbench
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          <Hardware3DLab />
        ) : (
        <>
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-2 mb-8">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              category === 'All'
                ? 'bg-[#0B1528] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.hardware.allCategories}
          </button>
          {HARDWARE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#0B1528] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Component Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#1D4ED8] transition-colors flex flex-col cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#0B1528] w-full">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  title={item.name}
                  track={item.category}
                  accentTone="navy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-col flex-1 w-full">
                <p className="text-xs font-semibold text-[#1D4ED8] mb-1.5">{item.category}</p>
                <h2 className="text-lg font-bold text-[#0B1528] mb-2">{item.name}</h2>
                <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">{item.summary}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1528]">
                  Inspect engineering guide <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
                </span>
              </div>
            </button>
          ))}
        </div>
        </>
        )}

        {/* Detailed Engineering Guide Drawer/Modal */}
        {activeComponent && (
          <div
            className="fixed inset-0 z-50 bg-[#071022]/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setActiveId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeComponent.name}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#1D4ED8]">{activeComponent.category}</p>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1528]">
                    {activeComponent.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close component guide"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-7">
                <div className="aspect-[16/8] rounded-xl overflow-hidden bg-[#0B1528] border border-slate-200">
                  <SafeImage
                    src={activeComponent.image}
                    alt={activeComponent.name}
                    title={activeComponent.name}
                    track={activeComponent.category}
                    accentTone="blue"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1528] mb-2">{t.hardware.whatItDoes}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeComponent.whatItDoes}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1528] mb-2">{t.hardware.howItWorks}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {activeComponent.howItWorks}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#0B1528] mb-2">{t.hardware.manufacturing}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeComponent.manufacturing}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Specs Table */}
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1528] mb-3">{t.hardware.specs}</h3>
                    <dl className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden text-sm">
                      {activeComponent.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex items-center justify-between gap-4 px-4 py-2.5 bg-slate-50/50"
                        >
                          <dt className="text-slate-500">{spec.label}</dt>
                          <dd className="font-semibold text-[#0B1528] text-right tabular-nums">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Common Applications & Beginner Notes */}
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-sm font-bold text-[#0B1528] mb-2">
                        {t.hardware.applications}
                      </h3>
                      <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                        {activeComponent.applications.map((app) => (
                          <li key={app}>{app}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                      <h3 className="text-xs font-bold text-[#1D4ED8] mb-1">
                        {t.hardware.learningNotes}
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {activeComponent.learningNotes}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Related Courses & AI Tutor */}
                <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 mr-1">
                      {t.hardware.relatedCourses}:
                    </span>
                    {activeComponent.relatedCourseIds.map((cid) => {
                      const c = courses.find((item) => item.id === cid);
                      if (!c) return null;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            setActiveId(null);
                            navigate('course-detail', { courseId: cid });
                          }}
                          className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          {c.title}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const name = activeComponent.name;
                      setActiveId(null);
                      openTutor({
                        context: `Hardware Component: ${name}`,
                        prompt: `Explain ${name} for a beginner with one simple project idea.`,
                      });
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    {t.hardware.askTutor}
                  </button>
                </div>

                <SectionMediaGallery
                  section="hardware"
                  targetId={activeComponent.id}
                  heading="Component Datasheets & Media"
                  subtitle={`Photos, videos, PDFs, and documents for ${activeComponent.name}.`}
                  className="pt-4 border-t border-slate-200"
                />
              </div>
            </div>
          </div>
        )}

        <SectionMediaGallery
          section="hardware"
          heading="Hardware Guide Materials & Media"
          subtitle="Wiring diagrams, datasheets, lab photos, and walkthrough videos."
          className="mt-12"
        />
      </div>
    </div>
  );
}
