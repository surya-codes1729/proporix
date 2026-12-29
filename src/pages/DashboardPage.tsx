import { Award, ArrowRight, Bookmark, CheckCircle2, Flame, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

export function DashboardPage() {
  const {
    activeLearner,
    isAdmin,
    authError,
    signInWithGoogle,
    setLoginRoleTab,
    courses,
    progress,
    navigate,
    t,
  } = useApp();

  const enrolledList = courses.filter((c) => progress.enrolledCourses.includes(c.id));
  const savedList = courses.filter((c) => progress.savedCourses.includes(c.id));
  const quizEntries = Object.entries(progress.quizScores);

  return (
    <div className="bg-slate-50 min-h-[78vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
              {t.dashboard.pageTitle}
            </h1>
            <p className="text-[15.5px] text-slate-600 mt-1.5">
              {activeLearner
                ? `Welcome back, ${activeLearner.name}`
                : t.dashboard.pageSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1528] text-white text-xs font-semibold hover:bg-[#13223E] cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-blue-300" />
                {t.dashboard.openAdmin}
              </button>
            )}
            {!activeLearner && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab('student');
                    navigate('login');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-[#0B1528] text-sm font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Login with Email
                </button>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
                >
                  Sign in with Google
                </button>
              </>
            )}
          </div>
        </div>

        {/* Auth Error or Demo Notice */}
        {authError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {authError}
          </div>
        )}

        {!activeLearner && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-[#0B1528] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t.dashboard.demoBanner}</span>
            <button
              type="button"
              onClick={() => {
                setLoginRoleTab('student');
                navigate('login');
              }}
              className="text-xs font-bold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Email or Google →
            </button>
          </div>
        )}

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">{t.dashboard.enrolled}</p>
            <p className="text-3xl font-extrabold text-[#0B1528] mt-1 tabular-nums">
              {enrolledList.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">{t.dashboard.saved}</p>
            <p className="text-3xl font-extrabold text-[#0B1528] mt-1 tabular-nums">
              {savedList.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">{t.dashboard.completedLessons}</p>
            <p className="text-3xl font-extrabold text-[#1D4ED8] mt-1 tabular-nums">
              {progress.completedLessons.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Flame className="w-3.5 h-3.5 text-[#DC2626]" />
              {t.dashboard.streak}
            </div>
            <p className="text-3xl font-extrabold text-[#0B1528] mt-1 tabular-nums">
              {progress.streakDays} <span className="text-sm font-semibold text-slate-500">days</span>
            </p>
          </div>
        </div>

        {/* Enrolled Courses */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#0B1528]">{t.dashboard.enrolled}</h2>
            <button
              type="button"
              onClick={() => navigate('courses', { track: 'All' })}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Browse all courses
            </button>
          </div>

          {enrolledList.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600 mb-4">
                You have not started a course yet. Pick any free track to begin building progress.
              </p>
              <button
                type="button"
                onClick={() => navigate('courses', { track: 'All' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                Explore Free Courses
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolledList.map((course) => {
                const done = course.lessons.filter((l) =>
                  progress.completedLessons.includes(l.id),
                ).length;
                const pct = course.lessons.length
                  ? Math.round((done / course.lessons.length) * 100)
                  : 0;
                return (
                  <div
                    key={course.id}
                    className="p-5 border border-slate-200 rounded-xl flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-slate-500 mb-1">
                        {course.track} · {course.difficulty}
                      </p>
                      <h3 className="text-base font-bold text-[#0B1528]">{course.title}</h3>
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-slate-500 mb-1 tabular-nums">
                          <span>
                            {done}/{course.lessons.length} lessons
                          </span>
                          <span className="font-semibold text-[#1D4ED8]">{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('course-detail', { courseId: course.id })}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
                    >
                      {t.dashboard.continueLearning}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom 3 Panels: Saved, Quiz Results, Certificates */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Saved Courses */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0B1528] flex items-center gap-2 mb-4">
              <Bookmark className="w-4 h-4 text-[#1D4ED8]" />
              {t.dashboard.saved}
            </h2>
            {savedList.length === 0 ? (
              <p className="text-sm text-slate-500">Bookmark courses in the catalog to find them quickly here.</p>
            ) : (
              <ul className="space-y-2.5">
                {savedList.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => navigate('course-detail', { courseId: c.id })}
                      className="text-sm font-semibold text-[#0B1528] hover:text-[#1D4ED8] text-left cursor-pointer"
                    >
                      {c.title}
                    </button>
                    <p className="text-xs text-slate-500">{c.track}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Quiz Results */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0B1528] flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {t.dashboard.quizResults}
            </h2>
            {quizEntries.length === 0 ? (
              <p className="text-sm text-slate-500">Submit a chapter quiz to record your best score here.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {quizEntries.map(([cid, score]) => {
                  const c = courses.find((item) => item.id === cid);
                  return (
                    <li key={cid} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-700 truncate">
                        {c?.title || cid}
                      </span>
                      <span className="font-bold text-[#1D4ED8] tabular-nums">{score}%</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Earned Certificates */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0B1528] flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-[#1D4ED8]" />
              {t.dashboard.certificates}
            </h2>
            {progress.certificates.length === 0 ? (
              <p className="text-sm text-slate-500">
                Complete all lessons in any course and pass its quiz (60%+) to earn a printable certificate.
              </p>
            ) : (
              <ul className="space-y-3">
                {progress.certificates.map((cert) => (
                  <li key={cert.certificateId} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-sm font-bold text-[#0B1528]">{cert.courseTitle}</p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      Score {cert.score}% · {cert.issuedDate}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('course-detail', { courseId: cert.courseId })}
                      className="mt-2 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Open printable certificate
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <SectionMediaGallery
          section="dashboard"
          heading="Student Handouts & Resources"
          subtitle="Roadmaps, study schedules, PDF guides, and orientation videos."
        />
      </div>
    </div>
  );
}
