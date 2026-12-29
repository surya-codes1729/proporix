import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Code2,
  Cpu,
  Cloud,
  Layers,
  Bot,
  Terminal,
  Check,
  Mail,
  Camera,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRACKS } from '../data/courses';
import {
  ACADEMY_OWNERS,
  EXAMPLE_MILESTONES,
  LEARNING_ROADMAP,
  PRACTICAL_PROJECTS,
  WHY_CHOOSE_ITEMS,
} from '../data/platformData';
import { SafeImage } from '../components/SafeImage';
import { SectionMediaGallery } from '../components/SectionMediaGallery';
import { FeedbackSection } from '../components/FeedbackSection';
import { ScrollReveal } from '../components/ScrollReveal';
import { TrackName } from '../types';

const TRACK_ICONS: Record<TrackName, typeof Code2> = {
  Programming: Code2,
  'Artificial Intelligence': Layers,
  'Hardware & Electronics': Cpu,
  'Robotics & Automation': Bot,
  'Cloud & Data': Cloud,
};

export function HomePage() {
  const {
    navigate,
    t,
    notices,
    courses,
    subscribeNewsletter,
    openTutor,
    isAdmin,
    leadershipPhotos,
    uploadLeadershipPhoto,
    resetLeadershipPhoto,
  } = useApp();
  const [email, setEmail] = useState('');
  const [subFeedback, setSubFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoBusyEmail, setPhotoBusyEmail] = useState<string | null>(null);
  const [photoNotice, setPhotoNotice] = useState<{ email: string; ok: boolean; message: string } | null>(null);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});

  const visibleNotices = notices.filter((n) => n.published).slice(0, 3);

  const handleLeaderPhotoChange = async (leaderEmail: string, file: File | undefined) => {
    if (!file) return;
    setPhotoBusyEmail(leaderEmail);
    setPhotoNotice(null);
    const res = await uploadLeadershipPhoto(leaderEmail, file);
    if (res.ok) {
      setBrokenPhotos((prev) => ({ ...prev, [leaderEmail.toLowerCase()]: false }));
      setPhotoNotice({ email: leaderEmail, ok: true, message: 'Profile picture updated!' });
    } else {
      setPhotoNotice({ email: leaderEmail, ok: false, message: res.error || 'Could not update photo.' });
    }
    setPhotoBusyEmail(null);
  };

  const handleLeaderPhotoReset = async (leaderEmail: string) => {
    setPhotoBusyEmail(leaderEmail);
    setPhotoNotice(null);
    const res = await resetLeadershipPhoto(leaderEmail);
    if (res.ok) {
      setBrokenPhotos((prev) => ({ ...prev, [leaderEmail.toLowerCase()]: false }));
      setPhotoNotice({ email: leaderEmail, ok: true, message: 'Restored default photo.' });
    } else {
      setPhotoNotice({ email: leaderEmail, ok: false, message: res.error || 'Could not reset photo.' });
    }
    setPhotoBusyEmail(null);
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await subscribeNewsletter(email);
    setSubFeedback(result);
    if (result.ok) setEmail('');
    setSubmitting(false);
  };

  return (
    <div className="bg-white">
      {/* Top Featured Banner */}
      <section className="bg-gradient-to-b from-[#DBEAFE]/60 via-[#EFF6FF]/60 to-white border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4 sm:pb-6">
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm animate-zoom-in">
            <img
              src="/assets/aistudio/proporix_banner_clean.jpg"
              alt="PROPORIX — Build, Innovate, Grow Together"
              className="w-full h-auto block object-cover transition-transform duration-700 hover:scale-[1.015]"
            />
          </div>
        </div>
      </section>

      {/* 1. Hero Section with subtle square grid pattern & drifting ambient orbs */}
      <section className="relative hero-grid-pattern border-b border-slate-200 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-400/15 blur-3xl orb-drift-a"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-12 w-80 h-80 rounded-full bg-emerald-400/15 blur-3xl orb-drift-b"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-1/3 w-52 h-52 rounded-full bg-red-400/10 blur-3xl orb-drift-a"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-semibold text-[#1D4ED8] mb-4 tracking-tight animate-fade-right">
                {t.hero.eyebrow}
              </p>
              <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold text-[#0B1528] leading-[1.08] tracking-[-0.03em] text-balance mb-5 animate-fade-right animate-delay-1">
                {t.hero.headline}
              </h1>
              <p className="text-[16px] text-slate-600 leading-[1.68] max-w-xl mb-8 animate-fade-right animate-delay-2">
                {t.hero.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 animate-fade-up animate-delay-3">
                <button
                  type="button"
                  onClick={() => navigate('courses', { track: 'All' })}
                  className="btn-shine inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.ctaCourses}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('compiler')}
                  className="btn-shine inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Terminal className="w-4 h-4" />
                  {t.hero.ctaCompiler}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('hardware')}
                  className="btn-shine inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.ctaHardware}
                </button>
              </div>
            </div>

            {/* Right Cinematic Lab Illustration */}
            <div className="lg:col-span-6 animate-fade-left animate-delay-2">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0B1528] aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px] shadow-md float-gentle">
                <SafeImage
                  src="/src/assets/images/hero_digital_lab_1798018379768.jpg"
                  alt="Futuristic PROPORIX digital engineering laboratory with computers, robotic arm, microchips, and royal blue lighting"
                  title="PROPORIX Digital Academy"
                  accentTone="blue"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071022]/90 via-[#071022]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {t.hero.overlayTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-blue-200 font-medium mt-1">
                    {t.hero.overlaySubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Highlights Row */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-slate-200">
            <div className="lg:pr-6">
              <p className="text-lg font-bold text-[#059669] tabular-nums">{t.highlights.freeTitle}</p>
              <p className="text-sm text-slate-600 mt-0.5">{t.highlights.freeSub}</p>
            </div>
            <div className="lg:px-6">
              <p className="text-lg font-bold text-[#1D4ED8] tabular-nums">{t.highlights.compilerTitle}</p>
              <p className="text-sm text-slate-600 mt-0.5">{t.highlights.compilerSub}</p>
            </div>
            <div className="lg:px-6">
              <p className="text-lg font-bold text-[#DC2626] tabular-nums">{t.highlights.langTitle}</p>
              <p className="text-sm text-slate-600 mt-0.5">{t.highlights.langSub}</p>
            </div>
            <div className="lg:pl-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold text-[#0B1528]">{t.highlights.aiTitle}</p>
                <button
                  type="button"
                  onClick={() => openTutor({ context: 'Homepage overview' })}
                  className="text-sm font-semibold text-[#059669] hover:underline mt-0.5 cursor-pointer"
                >
                  {t.highlights.aiSub}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Official Notice Board */}
      <ScrollReveal direction="up">
      <section id="notice-board" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
              {t.sections.noticeBoardTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5">
              {t.sections.noticeBoardSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('notices')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.sections.viewAllNotices}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {visibleNotices.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
            <Bell className="w-7 h-7 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0B1528]">No published notices yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Check back soon for new course announcements and lab updates.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
            {visibleNotices.map((notice) => (
              <article
                key={notice.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1.5 max-w-3xl">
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
                  <h3 className="text-base sm:text-lg font-bold text-[#0B1528]">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{notice.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('notices')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 self-start md:mt-1 cursor-pointer"
                >
                  Read details
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
      </ScrollReveal>

      {/* 4. Technology Skill Showcase (3 Large Illustrated Cards) */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="right">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
              {t.sections.showcaseTitle}
            </h2>
            <p className="text-[15px] text-slate-600 mt-1.5">{t.sections.showcaseSubtitle}</p>
          </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={80}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {/* Card 1 */}
            <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col card-lift">
              <div className="aspect-[4/3] overflow-hidden bg-[#0B1528]">
                <SafeImage
                  src="/src/assets/images/track_software_ai_1798018379519.jpg"
                  alt="Software and Applied AI Workstation"
                  title={t.showcase.softwareTitle}
                  track="Programming"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs font-semibold text-[#1D4ED8] mb-2">{t.showcase.softwareBadge}</p>
                <h3 className="text-xl font-bold text-[#0B1528] mb-2">{t.showcase.softwareTitle}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{t.showcase.softwareDesc}</p>
                <ul className="space-y-2 text-sm text-slate-700 mb-6">
                  {['Python, C/C++, JS, TS & SQL tracks', 'Full Stack Web Development workflows', 'Applied AI & Prompt Engineering'].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('courses', { track: 'Programming' })}
                  className="mt-auto inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
                >
                  {t.showcase.softwareBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>

            {/* Card 2 */}
            <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col card-lift">
              <div className="aspect-[4/3] overflow-hidden bg-[#0B1528]">
                <SafeImage
                  src="/src/assets/images/track_hardware_robotics_1798018379690.jpg"
                  alt="Hardware and Robotics Engineering Workbench"
                  title={t.showcase.hardwareTitle}
                  track="Hardware & Electronics"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs font-semibold text-[#059669] mb-2">{t.showcase.hardwareBadge}</p>
                <h3 className="text-xl font-bold text-[#0B1528] mb-2">{t.showcase.hardwareTitle}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{t.showcase.hardwareDesc}</p>
                <ul className="space-y-2 text-sm text-slate-700 mb-6">
                  {['Arduino Uno, ESP32 & Raspberry Pi guides', 'Temperature & ultrasonic sensor basics', 'Motor drivers & closed-loop robotics'].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('hardware')}
                  className="mt-auto inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] transition-colors cursor-pointer"
                >
                  {t.showcase.hardwareBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>

            {/* Card 3 */}
            <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col card-lift">
              <div className="aspect-[4/3] overflow-hidden bg-[#0B1528]">
                <SafeImage
                  src="/src/assets/images/track_cloud_data_1798018377771.jpg"
                  alt="Cloud Computing and Emerging Technology Architecture"
                  title={t.showcase.cloudTitle}
                  track="Cloud & Data"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs font-semibold text-[#DC2626] mb-2">{t.showcase.cloudBadge}</p>
                <h3 className="text-xl font-bold text-[#0B1528] mb-2">{t.showcase.cloudTitle}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{t.showcase.cloudDesc}</p>
                <ul className="space-y-2 text-sm text-slate-700 mb-6">
                  {['Cloud deployment & security fundamentals', 'SQL, databases & schema modeling', 'Data analytics & spreadsheet workflows'].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('courses', { track: 'Cloud & Data' })}
                  className="mt-auto inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  {t.showcase.cloudBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. Featured Learning Tracks */}
      <ScrollReveal direction="up">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
            {t.sections.featuredTracksTitle}
          </h2>
          <p className="text-[15px] text-slate-600 mt-1.5">{t.sections.featuredTracksSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TRACKS.map((track, idx) => {
            const Icon = TRACK_ICONS[track];
            const count = courses.filter((c) => c.track === track).length;
            const palettes = [
              { icon: 'text-[#1D4ED8]', border: 'hover:border-[#1D4ED8]', title: 'group-hover:text-[#1D4ED8]' },
              { icon: 'text-[#059669]', border: 'hover:border-[#059669]', title: 'group-hover:text-[#059669]' },
              { icon: 'text-[#DC2626]', border: 'hover:border-[#DC2626]', title: 'group-hover:text-[#DC2626]' },
            ];
            const tone = palettes[idx % palettes.length];
            return (
              <button
                key={track}
                type="button"
                onClick={() => navigate('courses', { track })}
                className={`text-left p-5 rounded-xl border border-slate-200 bg-white ${tone.border} card-lift group cursor-pointer`}
              >
                <Icon className={`w-5 h-5 ${tone.icon} mb-3`} />
                <h3 className={`text-sm font-bold text-[#0B1528] ${tone.title} transition-colors`}>
                  {track}
                </h3>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">{count} free courses</p>
              </button>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* 6. Why Choose PROPORIX */}
      <ScrollReveal direction="zoom">
      <section className="bg-[#0B1528] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t.sections.whyChooseTitle}
            </h2>
            <p className="text-[15px] text-slate-300 mt-1.5">{t.sections.whyChooseSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const numColors = ['text-blue-400', 'text-emerald-400', 'text-red-400'];
              return (
                <div key={item.title} className="pt-5 border-t border-white/15">
                  <p className={`text-xs font-mono ${numColors[idx % numColors.length]} mb-2 tabular-nums`}>
                    {String(idx + 1).padStart(2, '0')}.
                  </p>
                  <h3 className="text-lg font-bold text-white mb-1.5">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 7. Practical Projects You Will Build */}
      <ScrollReveal direction="up">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
            {t.sections.projectsTitle}
          </h2>
          <p className="text-[15px] text-slate-600 mt-1.5">{t.sections.projectsSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRACTICAL_PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => navigate('course-detail', { courseId: project.courseId })}
              className="text-left p-6 rounded-xl border border-slate-200 bg-white hover:border-[#1D4ED8] card-lift flex flex-col cursor-pointer"
            >
              <p className="text-xs text-slate-500 mb-2">
                {project.track} <span aria-hidden="true">·</span> {project.level}
              </p>
              <h3 className="text-lg font-bold text-[#0B1528] mb-2">{project.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
                {project.description}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                View guided course <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* 8. Your Learning Roadmap */}
      <ScrollReveal direction="up">
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
              {t.sections.roadmapTitle}
            </h2>
            <p className="text-[15px] text-slate-600 mt-1.5">{t.sections.roadmapSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {LEARNING_ROADMAP.map((item, idx) => {
              const stageColors = ['text-[#1D4ED8]', 'text-[#059669]', 'text-[#DC2626]', 'text-[#1D4ED8]'];
              return (
                <div key={item.stage} className="bg-white border border-slate-200 rounded-xl p-6 card-lift">
                  <p className={`text-2xl font-extrabold ${stageColors[idx % stageColors.length]} tabular-nums mb-3`}>
                    {item.stage}
                  </p>
                  <h3 className="text-base font-bold text-[#0B1528] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 9. Example Learning Milestones */}
      <ScrollReveal direction="up">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
            {t.sections.milestonesTitle}
          </h2>
          <p className="text-[15px] text-slate-600 mt-1.5">{t.sections.milestonesSubtitle}</p>
          <p className="text-xs text-slate-500 mt-2">{t.sections.milestonesNote}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXAMPLE_MILESTONES.map((m) => (
            <article key={m.title} className="p-6 rounded-xl border border-slate-200 bg-white card-lift">
              <p className="text-xs font-semibold text-[#1D4ED8] mb-2">{m.label}</p>
              <h3 className="text-base font-bold text-[#0B1528] mb-2">{m.title}</h3>
              <p className="text-xs font-medium text-slate-700 leading-relaxed mb-3">{m.steps}</p>
              <p className="text-xs text-slate-500 leading-relaxed">{m.outcome}</p>
            </article>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* Uploaded Home Materials & Media (visible to students when populated, always accessible to admin) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <SectionMediaGallery
          section="home"
          heading="Featured Materials & Media"
          subtitle="Photos, videos, PDFs, and study resources published by the PROPORIX team."
        />
      </div>

      {/* Academy Leadership: Owner & Co-Owner */}
      <section className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 animate-fade-up">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
              Academy Leadership
            </h2>
            <p className="text-[15px] text-slate-600 mt-1.5">
              Connect directly with the PROPORIX founders for collaborations, guidance, and academic inquiries.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ACADEMY_OWNERS.map((person, idx) => {
              const emailKey = person.email.toLowerCase();
              const customPhoto = leadershipPhotos[emailKey];
              const photoUrl = customPhoto || person.defaultPhotoUrl || '';
              const showImage = Boolean(photoUrl && !brokenPhotos[emailKey]);
              const isBusy = photoBusyEmail === person.email;
              const notice = photoNotice?.email === person.email ? photoNotice : null;
              const initials = person.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={person.email}
                  className={`bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 sm:gap-5 card-lift animate-fade-up ${
                    idx === 1 ? 'animate-delay-1' : ''
                  }`}
                >
                  <div className="relative shrink-0">
                    <div
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 flex items-center justify-center ${
                        idx === 0
                          ? showImage
                            ? 'border-[#059669]/40 bg-[#0B1528]'
                            : 'border-[#059669] bg-[#059669]'
                          : showImage
                            ? 'border-[#DC2626]/40 bg-[#0B1528]'
                            : 'border-[#DC2626] bg-[#DC2626]'
                      } text-white font-extrabold text-xl shadow-sm`}
                    >
                      {showImage ? (
                        <img
                          src={photoUrl}
                          alt={`${person.name} — ${person.role}`}
                          onError={() => setBrokenPhotos((prev) => ({ ...prev, [emailKey]: true }))}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                    {isAdmin && (
                      <label
                        title={`Change ${person.name}'s profile picture`}
                        className={`absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#1D4ED8] text-white border-2 border-white shadow flex items-center justify-center hover:bg-[#1E40AF] transition-colors ${
                          isBusy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="sr-only"
                          disabled={isBusy}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            void handleLeaderPhotoChange(person.email, file);
                          }}
                        />
                      </label>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold ${
                        idx === 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                      }`}
                    >
                      {person.role}
                    </p>
                    <h3 className="text-lg font-bold text-[#0B1528] truncate">{person.name}</h3>
                    <a
                      href={`mailto:${person.email}`}
                      className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#1D4ED8] transition-colors mt-0.5 truncate max-w-full"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{person.email}</span>
                    </a>
                    {isAdmin && (
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <label
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-slate-50 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8] hover:border-blue-200 transition-colors ${
                            isBusy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                          }`}
                        >
                          <Camera className="w-3 h-3" />
                          {isBusy ? 'Updating...' : 'Change Photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="sr-only"
                            disabled={isBusy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleLeaderPhotoChange(person.email, file);
                            }}
                          />
                        </label>
                        {customPhoto && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleLeaderPhotoReset(person.email)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reset
                          </button>
                        )}
                      </div>
                    )}
                    {notice && (
                      <p
                        className={`text-[11px] font-medium mt-1.5 ${
                          notice.ok ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {notice.message}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Student Feedback */}
      <ScrollReveal direction="up">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <FeedbackSection />
        </div>
      </ScrollReveal>

      {/* 10. Newsletter */}
      <ScrollReveal direction="zoom">
      <section className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
            {t.sections.newsletterTitle}
          </h2>
          <p className="text-[15px] text-slate-600 mt-2 mb-6">{t.sections.newsletterSubtitle}</p>

          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.sections.newsletterPlaceholder}
              aria-label="Email address"
              className="flex-1 px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="btn-shine px-6 py-3 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : t.sections.newsletterButton}
            </button>
          </form>

          {subFeedback && (
            <p
              className={`mt-3 text-sm font-medium ${
                subFeedback.ok ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {subFeedback.message}
            </p>
          )}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
