import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Search, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRACKS } from '../data/courses';
import { Difficulty, TrackName } from '../types';
import { SafeImage } from '../components/SafeImage';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

export function CoursesPage() {
  const {
    courses,
    courseFilterTrack,
    navigate,
    progress,
    toggleSaveCourse,
    t,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<TrackName | 'All'>(courseFilterTrack);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    setSelectedTrack(courseFilterTrack);
  }, [courseFilterTrack]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      if (selectedTrack !== 'All' && course.track !== selectedTrack) return false;
      if (selectedDifficulty !== 'All' && course.difficulty !== selectedDifficulty) return false;
      if (savedOnly && !progress.savedCourses.includes(course.id)) return false;
      if (
        q &&
        !course.title.toLowerCase().includes(q) &&
        !course.description.toLowerCase().includes(q) &&
        !course.track.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, search, selectedTrack, selectedDifficulty, savedOnly, progress.savedCourses]);

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
            {t.courses.pageTitle}
          </h1>
          <p className="text-[15.5px] text-slate-600 mt-2 leading-relaxed">
            {t.courses.pageSubtitle}
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.courses.searchPlaceholder}
                aria-label="Search courses"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => {
                const label =
                  level === 'All'
                    ? t.courses.allLevels
                    : level === 'Beginner'
                      ? t.courses.beginner
                      : level === 'Intermediate'
                        ? t.courses.intermediate
                        : t.courses.advanced;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedDifficulty(level)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                      selectedDifficulty === level
                        ? 'bg-white text-[#0B1528] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1528]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                savedOnly
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
              {t.courses.savedOnly} ({progress.savedCourses.length})
            </button>
          </div>

          {/* Track Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSelectedTrack('All')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                selectedTrack === 'All'
                  ? 'bg-[#0B1528] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.courses.allTracks}
            </button>
            {TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  selectedTrack === track
                    ? 'bg-[#0B1528] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs font-medium text-slate-500 mb-5 tabular-nums">
          Showing {filteredCourses.length} of {courses.length} courses
        </p>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="text-sm font-semibold text-[#0B1528]">{t.courses.emptyState}</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedTrack('All');
                setSelectedDifficulty('All');
                setSavedOnly(false);
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const isSaved = progress.savedCourses.includes(course.id);
              const doneCount = course.lessons.filter((l) =>
                progress.completedLessons.includes(l.id),
              ).length;

              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-[#0B1528]">
                    <SafeImage
                      src={course.image}
                      alt={course.title}
                      title={course.title}
                      track={course.track}
                      accentTone={course.accentTone}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#1D4ED8]">{course.track}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700">{t.courses.freeLabel}</span>
                    </div>

                    <h2 className="text-lg font-bold text-[#0B1528] leading-snug mb-2">
                      {course.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-5">
                      {course.description}
                    </p>

                    {doneCount > 0 && (
                      <div className="mb-4">
                        <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1 tabular-nums">
                          <span>Progress</span>
                          <span>
                            {doneCount}/{course.lessons.length} lessons
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full transition-all"
                            style={{
                              width: `${Math.round((doneCount / course.lessons.length) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2.5 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => navigate('course-detail', { courseId: course.id })}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
                      >
                        {t.courses.viewCourse}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveCourse(course.id)}
                        aria-label={isSaved ? 'Remove saved course' : 'Save course'}
                        className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isSaved
                            ? 'bg-blue-50 text-[#1D4ED8] border-blue-200'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                        {isSaved ? t.courses.savedCourse : t.courses.saveCourse}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <SectionMediaGallery
          section="courses"
          heading="Courses Materials & Resources"
          subtitle="Shared slides, PDFs, lab videos, and documents for PROPORIX courses."
          className="mt-12"
        />
      </div>
    </div>
  );
}
