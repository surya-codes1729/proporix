import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  CheckCircle2,
  Circle,
  MessageSquare,
  Printer,
  Terminal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { SectionMediaGallery } from '../components/SectionMediaGallery';

export function CourseDetailPage() {
  const {
    courses,
    selectedCourseId,
    navigate,
    progress,
    enrollCourse,
    toggleSaveCourse,
    toggleLessonComplete,
    recordQuizScore,
    openTutor,
    t,
  } = useApp();

  const course = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || courses[0],
    [courses, selectedCourseId],
  );

  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  if (!course) return null;

  const activeLesson = course.lessons[activeLessonIndex] || course.lessons[0];
  const isSaved = progress.savedCourses.includes(course.id);
  const isEnrolled = progress.enrolledCourses.includes(course.id);
  const completedCount = course.lessons.filter((l) =>
    progress.completedLessons.includes(l.id),
  ).length;
  const pct = course.lessons.length
    ? Math.round((completedCount / course.lessons.length) * 100)
    : 0;
  const bestScore = progress.quizScores[course.id];
  const certificate = progress.certificates.find((c) => c.courseId === course.id);

  const handleSubmitQuiz = () => {
    if (course.quiz.length === 0) return;
    let correct = 0;
    course.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / course.quiz.length) * 100);
    recordQuizScore(course.id, score);
    setQuizSubmitted(true);
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('courses')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B1528] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Courses
        </button>

        {/* Course Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
                <span className="font-semibold text-[#1D4ED8]">{course.track}</span>
                <span aria-hidden="true">·</span>
                <span>{course.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{course.duration}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700">{t.courses.freeLabel}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight mb-3">
                {course.title}
              </h1>
              <p className="text-[15.5px] text-slate-600 leading-relaxed mb-6 max-w-2xl">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    enrollCourse(course.id);
                    document.getElementById('lesson-workspace')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
                >
                  {isEnrolled ? t.courses.continueLearning : t.courses.startLearning}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveCourse(course.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-blue-50 text-[#1D4ED8] border-blue-200'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? t.courses.savedCourse : t.courses.saveCourse}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openTutor({
                      context: `Course: ${course.title} (${course.track})`,
                      prompt: `Give me a concise study plan for ${course.title}.`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-100 text-[#0B1528] text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#1D4ED8]" />
                  Ask AI Tutor
                </button>
              </div>

              {/* Progress Bar */}
              <div className="max-w-md">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                  <span className="font-semibold">
                    {completedCount} of {course.lessons.length} lessons completed ({pct}%)
                  </span>
                  {bestScore !== undefined && (
                    <span className="font-semibold text-[#1D4ED8]">Best Quiz: {bestScore}%</span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0B1528] min-h-[240px]">
              <SafeImage
                src={course.image}
                alt={course.title}
                title={course.title}
                track={course.track}
                accentTone={course.accentTone}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Learning Outcomes */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8">
          <h2 className="text-xl font-bold text-[#0B1528] mb-4">{t.courses.outcomes}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {course.outcomes.map((outcome, i) => (
              <div key={outcome} className="flex items-start gap-3">
                <span className="text-xs font-mono font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                  0{i + 1}.
                </span>
                <p className="text-sm text-slate-700 leading-relaxed">{outcome}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Chapter Workspace */}
        <section id="lesson-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Chapter List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 self-start">
            <h2 className="text-base font-bold text-[#0B1528] mb-4">{t.courses.curriculum}</h2>
            <div className="space-y-2">
              {course.lessons.map((lesson, idx) => {
                const done = progress.completedLessons.includes(lesson.id);
                const selected = idx === activeLessonIndex;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveLessonIndex(idx)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                      selected
                        ? 'border-[#1D4ED8] bg-blue-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B1528] leading-snug">
                        {lesson.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{lesson.duration}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Lesson Viewer */}
          {activeLesson && (
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500 mb-1 tabular-nums">
                    Lesson {activeLessonIndex + 1} of {course.lessons.length} · {activeLesson.duration}
                  </p>
                  <h3 className="text-2xl font-bold text-[#0B1528]">{activeLesson.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5">{activeLesson.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLessonComplete(course.id, activeLesson.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    progress.completedLessons.includes(activeLesson.id)
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {progress.completedLessons.includes(activeLesson.id)
                    ? t.courses.completed
                    : t.courses.markComplete}
                </button>
              </div>

              <div className="space-y-4">
                {activeLesson.content.map((para, i) => (
                  <p key={i} className="text-[15px] text-slate-700 leading-[1.7]">
                    {para}
                  </p>
                ))}
              </div>

              {activeLesson.codeExample && (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0B1528]">
                  <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-slate-300">
                    <span className="font-mono uppercase">{activeLesson.codeExample.language}</span>
                    <button
                      type="button"
                      onClick={() => navigate('compiler')}
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-300 hover:text-white cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Open Online Compiler
                    </button>
                  </div>
                  <pre className="p-4 text-xs sm:text-[13px] font-mono text-slate-100 overflow-x-auto leading-relaxed">
                    <code>{activeLesson.codeExample.snippet}</code>
                  </pre>
                </div>
              )}

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-semibold text-[#1D4ED8] mb-1.5">
                  {t.courses.practiceExercise}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{activeLesson.exercise}</p>
              </div>
            </div>
          )}
        </section>

        {/* Knowledge Check Quiz */}
        {course.quiz.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h2 className="text-xl font-bold text-[#0B1528]">{t.courses.knowledgeCheck}</h2>
              <p className="text-xs text-slate-500">Score 60% or higher to qualify for your certificate.</p>
            </div>

            <div className="space-y-6">
              {course.quiz.map((q, qi) => (
                <div key={q.id} className="pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <p className="text-sm font-bold text-[#0B1528] mb-3">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oi) => {
                      const picked = answers[q.id] === oi;
                      const isCorrect = q.correctIndex === oi;
                      let btnStyle = 'border-slate-200 text-slate-700 hover:bg-slate-50';
                      if (quizSubmitted) {
                        if (isCorrect) btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                        else if (picked) btnStyle = 'border-red-400 bg-red-50 text-red-900';
                      } else if (picked) {
                        btnStyle = 'border-[#1D4ED8] bg-blue-50 text-[#0B1528]';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (!quizSubmitted) {
                              setAnswers((prev) => ({ ...prev, [q.id]: oi }));
                            }
                          }}
                          className={`text-left px-4 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="mt-2.5 text-xs text-slate-600">
                      <span className="font-semibold text-[#0B1528]">Explanation:</span>{' '}
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                Submit Quiz
              </button>
              {quizSubmitted && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizSubmitted(false);
                    setAnswers({});
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Retake Quiz
                </button>
              )}
              {bestScore !== undefined && (
                <span className="text-sm font-semibold text-[#0B1528] tabular-nums">
                  Recorded best score: {bestScore}%
                </span>
              )}
            </div>
          </section>
        )}

        {/* Practical Project */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8">
          <p className="text-xs font-semibold text-[#1D4ED8] mb-1.5">{t.courses.practicalProject}</p>
          <h2 className="text-xl font-bold text-[#0B1528] mb-2">{course.project.title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-5 max-w-3xl">
            {course.project.summary}
          </p>
          <ol className="space-y-2.5">
            {course.project.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Course Uploaded Materials */}
        <SectionMediaGallery
          section="courses"
          targetId={course.id}
          heading="Course Materials & Attachments"
          subtitle={`Photos, videos, PDFs, and documents attached to ${course.title}.`}
          className="my-8"
        />

        {/* Completion Certificate */}
        {certificate ? (
          <section className="bg-[#0B1528] text-white rounded-2xl p-8 sm:p-10 border border-blue-900 print:border-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold">
                  <Award className="w-4 h-4" />
                  {t.courses.certificateTitle}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {certificate.courseTitle}
                </h2>
                <p className="text-sm text-slate-300">
                  Awarded to <strong className="text-white">{certificate.learnerName}</strong> · Quiz Score{' '}
                  <span className="tabular-nums font-semibold text-white">{certificate.score}%</span> · Issued{' '}
                  <span className="tabular-nums">{certificate.issuedDate}</span>
                </p>
                <p className="text-xs font-mono text-slate-400">
                  Certificate ID: {certificate.certificateId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#2563EB] shrink-0 cursor-pointer print:hidden"
              >
                <Printer className="w-4 h-4" />
                {t.courses.downloadCertificate}
              </button>
            </div>
          </section>
        ) : (
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-6 text-center">
            <p className="text-sm font-semibold text-[#0B1528]">
              Complete all {course.lessons.length} lessons and score at least 60% on the quiz to unlock your completion certificate.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
