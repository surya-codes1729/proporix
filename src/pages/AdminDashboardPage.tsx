import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRACKS } from '../data/courses';
import { HARDWARE_CATEGORIES } from '../data/hardware';
import { ACADEMY_OWNERS } from '../data/platformData';
import { formatBytes, SectionUploadManager, UPLOAD_SECTIONS } from '../components/SectionUploadManager';
import { UploadKindIcon, UploadKindLabel } from '../components/SectionMediaGallery';
import {
  AuthorizedAdminRecord,
  Course,
  Difficulty,
  FeedbackItem,
  HardwareCategory,
  HardwareComponent,
  Language,
  Lesson,
  MediaResourceItem,
  MediaType,
  NewsletterSubscriber,
  NoticeCategory,
  NoticeItem,
  QuizQuestion,
  SupportTicket,
  TrackName,
  UploadSection,
} from '../types';

type AdminTab =
  | 'overview'
  | 'admins'
  | 'uploads'
  | 'notices'
  | 'courses'
  | 'hardware'
  | 'library'
  | 'tickets'
  | 'feedback'
  | 'subscribers';

const ADMIN_COPY: Record<Language, { eyebrow: string; title: string; lockBtn: string }> = {
  en: { eyebrow: 'Authorized Administrator', title: 'PROPORIX Admin Workspace', lockBtn: 'Lock Admin' },
  bn: { eyebrow: 'অনুমোদিত অ্যাডমিনিস্ট্রেটর', title: 'PROPORIX অ্যাডমিন ওয়ার্কস্পেস', lockBtn: 'অ্যাডমিন লক করুন' },
  hi: { eyebrow: 'अधिकृत व्यवस्थापक', title: 'PROPORIX एडमिन वर्कस्पेस', lockBtn: 'एडमिन लॉक करें' },
};

export function AdminDashboardPage() {
  const {
    user,
    language,
    isAdmin,
    adminIdentity,
    firebaseAdmin,
    adminAuthMode,
    verifyAdminAuthId,
    setupAdminAuthId,
    fetchAuthorizedAdmins,
    registerAuthorizedAdmin,
    removeAuthorizedAdmin,
    lockAdminSession,
    navigate,
    announcement,
    saveAnnouncement,
    notices,
    saveNotice,
    deleteNotice,
    courses,
    addCourseRecord,
    deleteCourseRecord,
    hardware,
    addHardwareRecord,
    deleteHardwareRecord,
    library,
    addLibraryResource,
    deleteLibraryResource,
    tickets,
    updateTicketStatus,
    deleteTicketItem,
    fetchAdminTickets,
    fetchAdminNewsletter,
    deleteNewsletterSubscriber,
    sectionUploads,
    deleteSectionFile,
    fetchAdminFeedback,
    deleteFeedbackItem,
    leadershipPhotos,
    uploadLeadershipPhoto,
    resetLeadershipPhoto,
  } = useApp();

  const [leaderPhotoBusy, setLeaderPhotoBusy] = useState<string | null>(null);
  const copy = ADMIN_COPY[language];
  const [tab, setTab] = useState<AdminTab>('overview');
  const [uploadSectionFilter, setUploadSectionFilter] = useState<UploadSection | 'all'>('all');
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [feedbackAvg, setFeedbackAvg] = useState(0);
  const [serverTickets, setServerTickets] = useState<SupportTicket[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [authorizedAdmins, setAuthorizedAdmins] = useState<AuthorizedAdminRecord[]>([]);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionBusy, setAdminActionBusy] = useState(false);
  const [adminAccessError, setAdminAccessError] = useState('');
  const [feedback, setFeedback] = useState<string>('');
  const [gateName, setGateName] = useState('');
  const [gateEmail, setGateEmail] = useState('');
  const [authIdInput, setAuthIdInput] = useState('');
  const [authChecking, setAuthChecking] = useState(false);
  const [gateError, setGateError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    void fetchAdminFeedback().then((data) => {
      if (!data) return;
      setFeedbackList(data.items);
      setFeedbackAvg(data.averageRating);
    });
    void fetchAdminTickets().then((data) => {
      if (data) setServerTickets(data);
    });
    void fetchAdminNewsletter().then((data) => {
      if (data) setSubscribers(data);
    });
    void fetchAuthorizedAdmins().then((data) => {
      if (data) setAuthorizedAdmins(data);
    });
  }, [isAdmin, fetchAdminFeedback, fetchAdminTickets, fetchAdminNewsletter, fetchAuthorizedAdmins]);

  const mergedTickets = useMemo(() => {
    const byId = new Map<string, SupportTicket>();
    tickets.forEach((t) => byId.set(t.id, t));
    serverTickets.forEach((t) => byId.set(t.id, t));
    return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [tickets, serverTickets]);

  // Announcement state (stays synced when server/Firestore loads)
  const [annText, setAnnText] = useState(announcement.message);
  const [annActive, setAnnActive] = useState(announcement.active);
  useEffect(() => {
    setAnnText(announcement.message);
    setAnnActive(announcement.active);
  }, [announcement.message, announcement.active]);

  // Notice form state (create/edit)
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [editingNoticeDate, setEditingNoticeDate] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCat, setNoticeCat] = useState<NoticeCategory>('Platform Update');
  const [noticeDesc, setNoticeDesc] = useState('');
  const [noticeImportant, setNoticeImportant] = useState(false);

  // Course form state (create/edit + lessons + quiz)
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseTrack, setCourseTrack] = useState<TrackName>('Programming');
  const [courseDiff, setCourseDiff] = useState<Difficulty>('Beginner');
  const [courseDuration, setCourseDuration] = useState('5 hrs');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseLessons, setCourseLessons] = useState<Lesson[]>([]);
  const [courseQuiz, setCourseQuiz] = useState<QuizQuestion[]>([]);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('20 min');
  const [newLessonSummary, setNewLessonSummary] = useState('');
  const [newQuizQ, setNewQuizQ] = useState('');
  const [newQuizA, setNewQuizA] = useState('');
  const [newQuizB, setNewQuizB] = useState('');
  const [newQuizC, setNewQuizC] = useState('');
  const [newQuizD, setNewQuizD] = useState('');
  const [newQuizCorrect, setNewQuizCorrect] = useState(0);

  // Hardware form state (create/edit)
  const [editingHwId, setEditingHwId] = useState<string | null>(null);
  const [hwName, setHwName] = useState('');
  const [hwCat, setHwCat] = useState<HardwareCategory>('Microcontrollers');
  const [hwSummary, setHwSummary] = useState('');
  const [hwNotes, setHwNotes] = useState('');

  // Library form state (create/edit)
  const [editingLibId, setEditingLibId] = useState<string | null>(null);
  const [libTitle, setLibTitle] = useState('');
  const [libType, setLibType] = useState<MediaType>('PDF Notes');
  const [libTrack, setLibTrack] = useState<TrackName>('Programming');
  const [libDesc, setLibDesc] = useState('');
  const [libUrl, setLibUrl] = useState('');
  const [libPreview, setLibPreview] = useState('');

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleUnlockAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!gateName.trim() || !gateEmail.trim() || !authIdInput.trim() || authChecking) return;
    setGateError('');
    setAuthChecking(true);
    const result =
      adminAuthMode === 'setup_required'
        ? await setupAdminAuthId(gateName, gateEmail, authIdInput)
        : await verifyAdminAuthId(gateName, gateEmail, authIdInput);
    setAuthChecking(false);
    if (!result.ok) {
      setGateError(result.error || 'Invalid credentials.');
    } else {
      setAuthIdInput('');
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-[#0B1528] text-white border border-slate-700/80 rounded-2xl p-8 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Admin Login Required</h1>
              <p className="text-xs text-slate-400">PROPORIX Admin Authorization Gate</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {adminAuthMode === 'setup_required'
              ? 'No ADMIN_AUTH_ID secret is configured yet. Enter an authorized owner Gmail and create your Admin Authorization ID below.'
              : 'Enter your Name, registered admin Gmail, and server-verified Admin Authorization ID to unlock the PROPORIX Admin Workspace.'}
          </p>

          <form onSubmit={handleUnlockAdmin} className="space-y-3">
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                maxLength={160}
                value={gateEmail}
                onChange={(e) => setGateEmail(e.target.value)}
                placeholder="Registered Admin Email (Gmail)"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoComplete="off"
                required
                value={authIdInput}
                onChange={(e) => setAuthIdInput(e.target.value)}
                placeholder="Enter Admin Authorization ID"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {gateError && (
              <p className="text-xs text-red-200 bg-red-500/20 border border-red-400/30 rounded-lg px-3 py-2">
                {gateError}
              </p>
            )}

            <button
              type="submit"
              disabled={authChecking}
              className="w-full py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#2563EB] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {authChecking
                ? 'Verifying...'
                : adminAuthMode === 'setup_required'
                  ? 'Save & Unlock Admin Workspace'
                  : 'Unlock Admin Workspace'}
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
            <span>{user ? `Signed in as ${user.email}` : 'Protected Admin Portal'}</span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-blue-300 hover:text-white font-semibold cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!annText.trim()) return;
    await saveAnnouncement(annText.trim(), annActive);
    flash('Announcement bar updated & saved to server.');
  };

  // --- Notices CRUD ---
  const resetNoticeForm = () => {
    setEditingNoticeId(null);
    setEditingNoticeDate(null);
    setNoticeTitle('');
    setNoticeCat('Platform Update');
    setNoticeDesc('');
    setNoticeImportant(false);
  };

  const handleEditNotice = (n: NoticeItem) => {
    setEditingNoticeId(n.id);
    setEditingNoticeDate(n.date);
    setNoticeTitle(n.title);
    setNoticeCat(n.category);
    setNoticeDesc(n.description);
    setNoticeImportant(n.important);
  };

  const handleCreateOrUpdateNotice = async (e: FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeDesc.trim()) return;
    await saveNotice({
      id: editingNoticeId || `notice-${Date.now()}`,
      title: noticeTitle.trim(),
      category: noticeCat,
      date: editingNoticeId && editingNoticeDate ? editingNoticeDate : new Date().toISOString().slice(0, 10),
      description: noticeDesc.trim(),
      important: noticeImportant,
      published: true,
    });
    flash(editingNoticeId ? 'Notice updated.' : 'Notice published to the Notice Board.');
    resetNoticeForm();
  };

  // --- Courses CRUD + Lessons & Quiz Builder ---
  const resetCourseForm = () => {
    setEditingCourseId(null);
    setCourseTitle('');
    setCourseTrack('Programming');
    setCourseDiff('Beginner');
    setCourseDuration('5 hrs');
    setCourseDesc('');
    setCourseLessons([]);
    setCourseQuiz([]);
    setNewLessonTitle('');
    setNewLessonSummary('');
    setNewQuizQ('');
    setNewQuizA('');
    setNewQuizB('');
    setNewQuizC('');
    setNewQuizD('');
    setNewQuizCorrect(0);
  };

  const handleEditCourse = (c: Course) => {
    setEditingCourseId(c.id);
    setCourseTitle(c.title);
    setCourseTrack(c.track);
    setCourseDiff(c.difficulty);
    setCourseDuration(c.duration);
    setCourseDesc(c.description);
    setCourseLessons(c.lessons || []);
    setCourseQuiz(c.quiz || []);
  };

  const handleAddLesson = () => {
    if (!newLessonTitle.trim()) return;
    const summary = newLessonSummary.trim() || newLessonTitle.trim();
    const item: Lesson = {
      id: `l-${Date.now()}`,
      title: newLessonTitle.trim(),
      duration: newLessonDuration.trim() || '20 min',
      summary,
      content: [summary],
      exercise: `Practice the core concept from "${newLessonTitle.trim()}".`,
    };
    setCourseLessons((prev) => [...prev, item]);
    setNewLessonTitle('');
    setNewLessonSummary('');
  };

  const handleAddQuiz = () => {
    const opts = [newQuizA.trim(), newQuizB.trim(), newQuizC.trim(), newQuizD.trim()].filter(Boolean);
    if (!newQuizQ.trim() || opts.length < 2) return;
    const q: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: newQuizQ.trim(),
      options: opts,
      correctIndex: Math.min(newQuizCorrect, opts.length - 1),
      explanation: `Correct answer: ${opts[Math.min(newQuizCorrect, opts.length - 1)]}.`,
    };
    setCourseQuiz((prev) => [...prev, q]);
    setNewQuizQ('');
    setNewQuizA('');
    setNewQuizB('');
    setNewQuizC('');
    setNewQuizD('');
    setNewQuizCorrect(0);
  };

  const handleCreateOrUpdateCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDesc.trim()) return;
    await addCourseRecord({
      id: editingCourseId || `course-${Date.now()}`,
      title: courseTitle.trim(),
      track: courseTrack,
      difficulty: courseDiff,
      duration: courseDuration.trim() || '5 hrs',
      description: courseDesc.trim(),
      accentTone: 'blue',
      outcomes: [`Understand core concepts of ${courseTitle.trim()}`],
      project: {
        title: `${courseTitle.trim()} Mini Project`,
        summary: `Apply ${courseTitle.trim()} concepts in a guided build.`,
        steps: ['Scope objective', 'Build core workflow', 'Verify results'],
      },
      lessons: courseLessons.length > 0 ? courseLessons : undefined,
      quiz: courseQuiz,
      published: true,
    });
    flash(editingCourseId ? 'Course updated & saved.' : 'Course added to the catalog.');
    resetCourseForm();
  };

  // --- Hardware CRUD ---
  const resetHardwareForm = () => {
    setEditingHwId(null);
    setHwName('');
    setHwCat('Microcontrollers');
    setHwSummary('');
    setHwNotes('');
  };

  const handleEditHardware = (h: HardwareComponent) => {
    setEditingHwId(h.id);
    setHwName(h.name);
    setHwCat(h.category);
    setHwSummary(h.summary);
    setHwNotes(h.learningNotes);
  };

  const handleCreateOrUpdateHardware = async (e: FormEvent) => {
    e.preventDefault();
    if (!hwName.trim() || !hwSummary.trim()) return;
    await addHardwareRecord({
      id: editingHwId || `hw-${Date.now()}`,
      name: hwName.trim(),
      category: hwCat,
      summary: hwSummary.trim(),
      whatItDoes: hwSummary.trim(),
      howItWorks: 'Refer to datasheet electrical characteristics and pin definitions.',
      applications: ['Prototyping', 'Education'],
      manufacturing: 'Standard electronics PCB and semiconductor fabrication processes.',
      specs: [{ label: 'Category', value: hwCat }],
      learningNotes: hwNotes.trim() || 'Verify operating voltage before wiring.',
      relatedCourseIds: ['electronics-fundamentals'],
    });
    flash(editingHwId ? 'Hardware guide updated.' : 'Hardware guide saved.');
    resetHardwareForm();
  };

  // --- Library CRUD ---
  const resetLibraryForm = () => {
    setEditingLibId(null);
    setLibTitle('');
    setLibType('PDF Notes');
    setLibTrack('Programming');
    setLibDesc('');
    setLibUrl('');
    setLibPreview('');
  };

  const handleEditLibrary = (item: MediaResourceItem) => {
    setEditingLibId(item.id);
    setLibTitle(item.title);
    setLibType(item.type);
    setLibTrack(item.track);
    setLibDesc(item.description);
    setLibUrl(item.downloadUrl);
    setLibPreview(item.previewContent || '');
  };

  const handleCreateOrUpdateResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!libTitle.trim() || !libDesc.trim()) return;
    await addLibraryResource({
      id: editingLibId || `res-${Date.now()}`,
      title: libTitle.trim(),
      type: libType,
      track: libTrack,
      description: libDesc.trim(),
      downloadUrl: libUrl.trim(),
      durationOrSize: 'Study resource',
      previewContent: libPreview.trim() || libDesc.trim(),
    });
    flash(editingLibId ? 'Study resource updated.' : 'Media resource added to Library.');
    resetLibraryForm();
  };

  const handleExportSubscribersCsv = () => {
    const header = 'email,language,createdAt\n';
    const rows = subscribers
      .map((s) => `${JSON.stringify(s.email)},${s.language},${s.createdAt}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proporix-newsletter-subscribers.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const tabNames: Record<Language, Record<AdminTab, string>> = {
    en: {
      overview: 'Overview & Banner',
      admins: 'Admin Access',
      uploads: 'Uploads',
      notices: 'Notices',
      courses: 'Courses',
      hardware: 'Hardware',
      library: 'Library',
      tickets: 'Tickets',
      feedback: 'Feedback',
      subscribers: 'Subscribers',
    },
    bn: {
      overview: 'ওভারভিউ ও ব্যানার',
      admins: 'অ্যাডমিন অ্যাক্সেস',
      uploads: 'আপলোড',
      notices: 'নোটিশ',
      courses: 'কোর্স',
      hardware: 'হার্ডওয়্যার',
      library: 'লাইব্রেরি',
      tickets: 'টিকিট',
      feedback: 'ফিডব্যাক',
      subscribers: 'সাবস্ক্রাইবার',
    },
    hi: {
      overview: 'ओवरव्यू व बैनर',
      admins: 'एडमिन एक्सेस',
      uploads: 'अपलोड',
      notices: 'नोटिस',
      courses: 'कोर्स',
      hardware: 'हार्डवेयर',
      library: 'लाइब्रेरी',
      tickets: 'टिकट',
      feedback: 'फ़ीडबैक',
      subscribers: 'सब्सक्राइबर',
    },
  };
  const tn = tabNames[language];

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: tn.overview },
    { id: 'admins', label: `${tn.admins} (${authorizedAdmins.length})` },
    { id: 'uploads', label: `${tn.uploads} (${sectionUploads.length})` },
    { id: 'notices', label: `${tn.notices} (${notices.length})` },
    { id: 'courses', label: `${tn.courses} (${courses.length})` },
    { id: 'hardware', label: `${tn.hardware} (${hardware.length})` },
    { id: 'library', label: `${tn.library} (${library.length})` },
    { id: 'tickets', label: `${tn.tickets} (${mergedTickets.length})` },
    { id: 'feedback', label: `${tn.feedback} (${feedbackList.length})` },
    { id: 'subscribers', label: `${tn.subscribers} (${subscribers.length})` },
  ];

  const handleRegisterAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim() || adminActionBusy) return;
    setAdminAccessError('');
    setAdminActionBusy(true);
    const res = await registerAuthorizedAdmin(newAdminName, newAdminEmail);
    setAdminActionBusy(false);
    if (!res.ok) {
      setAdminAccessError(res.error || 'Could not register admin Gmail.');
      return;
    }
    if (res.items) setAuthorizedAdmins(res.items);
    setNewAdminName('');
    setNewAdminEmail('');
    flash('Admin access granted successfully.');
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">{copy.eyebrow}</p>
            <h1 className="text-3xl font-extrabold text-[#0B1528] tracking-tight">{copy.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              {adminIdentity ? (
                <>
                  Signed in as <strong className="text-[#0B1528]">{adminIdentity.name}</strong> ({adminIdentity.email}) ·{' '}
                </>
              ) : null}
              Changes save directly to the PROPORIX server across all visitors{firebaseAdmin ? ' and sync to Firebase.' : '.'}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {feedback && (
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                {feedback}
              </p>
            )}
            <button
              type="button"
              onClick={lockAdminSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {copy.lockBtn}
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                tab === item.id ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Catalog Courses</p>
                <p className="text-2xl font-extrabold text-[#0B1528] tabular-nums">{courses.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Hardware Guides</p>
                <p className="text-2xl font-extrabold text-[#0B1528] tabular-nums">{hardware.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Library Resources</p>
                <p className="text-2xl font-extrabold text-[#0B1528] tabular-nums">{library.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Support Tickets</p>
                <p className="text-2xl font-extrabold text-[#1D4ED8] tabular-nums">{mergedTickets.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Subscribers</p>
                <p className="text-2xl font-extrabold text-[#059669] tabular-nums">{subscribers.length}</p>
              </div>
            </div>

            <form
              onSubmit={handleSaveAnnouncement}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[#0B1528]">Top Announcement Bar</h2>
              <input
                type="text"
                maxLength={240}
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={annActive}
                  onChange={(e) => setAnnActive(e.target.checked)}
                />
                Show announcement bar globally
              </label>
              <div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
                >
                  Save Announcement
                </button>
              </div>
            </form>

            {/* Academy Leadership Profile Photos */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#0B1528]">Academy Leadership Profile Pictures</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a new JPG, PNG, WEBP, or GIF photo (up to 10 MB) to update the Owner or Co-Owner picture live across the website.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ACADEMY_OWNERS.map((person, idx) => {
                  const emailKey = person.email.toLowerCase();
                  const customPhoto = leadershipPhotos[emailKey];
                  const photoUrl = customPhoto || person.defaultPhotoUrl || '';
                  const busy = leaderPhotoBusy === person.email;
                  const initials = person.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={person.email}
                      className="border border-slate-200 rounded-xl p-4 flex items-center gap-4 bg-slate-50/60"
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center text-white font-extrabold text-lg ${
                          photoUrl ? 'bg-[#0B1528]' : idx === 0 ? 'bg-[#059669]' : 'bg-[#DC2626]'
                        }`}
                      >
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={person.name}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div>
                          <p className={`text-[11px] font-semibold ${idx === 0 ? 'text-[#059669]' : 'text-[#DC2626]'}`}>
                            {person.role}
                          </p>
                          <p className="text-sm font-bold text-[#0B1528] truncate">{person.name}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors ${
                              busy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                            }`}
                          >
                            <Camera className="w-3.5 h-3.5" />
                            {busy ? 'Uploading...' : 'Change Photo'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="sr-only"
                              disabled={busy}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                setLeaderPhotoBusy(person.email);
                                const res = await uploadLeadershipPhoto(person.email, file);
                                setFeedback(
                                  res.ok
                                    ? `Updated ${person.name}'s profile picture.`
                                    : res.error || 'Could not upload profile picture.',
                                );
                                setLeaderPhotoBusy(null);
                              }}
                            />
                          </label>
                          {customPhoto && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                setLeaderPhotoBusy(person.email);
                                const res = await resetLeadershipPhoto(person.email);
                                setFeedback(
                                  res.ok
                                    ? `Restored default photo for ${person.name}.`
                                    : res.error || 'Could not reset profile picture.',
                                );
                                setLeaderPhotoBusy(null);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'uploads' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <SectionUploadManager
                defaultSection={uploadSectionFilter === 'all' ? 'home' : uploadSectionFilter}
                onUploaded={(item) => flash(`Uploaded "${item.title}" to ${item.section}.`)}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setUploadSectionFilter('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                    uploadSectionFilter === 'all' ? 'bg-[#0B1528] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All ({sectionUploads.length})
                </button>
                {UPLOAD_SECTIONS.map((sec) => {
                  const count = sectionUploads.filter((x) => x.section === sec.id).length;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setUploadSectionFilter(sec.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                        uploadSectionFilter === sec.id ? 'bg-[#1D4ED8] text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sec.label} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {sectionUploads
                  .filter((item) => uploadSectionFilter === 'all' || item.section === uploadSectionFilter)
                  .map((item) => {
                    const secLabel = UPLOAD_SECTIONS.find((s) => s.id === item.section)?.label || item.section;
                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                            {item.kind === 'photo' ? (
                              <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <UploadKindIcon kind={item.kind} className="w-5 h-5 text-[#1D4ED8]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1D4ED8] truncate">
                              {secLabel}
                              {item.targetId ? ` · ${item.targetId}` : ''} · {UploadKindLabel(item.kind)} · {formatBytes(item.sizeBytes)}
                            </p>
                            <h3 className="text-sm font-bold text-[#0B1528] truncate">{item.title}</h3>
                            <p className="text-xs text-slate-500 truncate">{item.originalName}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                            title="Open file"
                            aria-label={`Open ${item.title}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <a
                            href={item.downloadUrl}
                            download={item.originalName}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                            title="Download file"
                            aria-label={`Download ${item.title}`}
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await deleteSectionFile(item.id);
                              flash(res.ok ? 'File removed.' : res.error || 'Could not remove file.');
                            }}
                            className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete file"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                {sectionUploads.filter((item) => uploadSectionFilter === 'all' || item.section === uploadSectionFilter).length === 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                    No uploaded files in this section yet. Use the uploader on the left to add photos, videos, PDFs, or documents.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateOrUpdateNotice}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 self-start"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1528]">
                  {editingNoticeId ? 'Edit Notice' : 'Publish New Notice'}
                </h2>
                {editingNoticeId && (
                  <button
                    type="button"
                    onClick={resetNoticeForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="Notice title"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <select
                value={noticeCat}
                onChange={(e) => setNoticeCat(e.target.value as NoticeCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Platform Update">Platform Update</option>
                <option value="New Course">New Course</option>
                <option value="Lab Release">Lab Release</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Event">Event</option>
              </select>
              <textarea
                required
                rows={4}
                placeholder="Notice description"
                value={noticeDesc}
                onChange={(e) => setNoticeDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noticeImportant}
                  onChange={(e) => setNoticeImportant(e.target.checked)}
                />
                Mark as Important Notice
              </label>
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                {editingNoticeId ? 'Update Notice' : 'Publish Notice'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {n.category} · {n.date}{' '}
                      {n.important && <span className="text-[#DC2626] font-semibold">· Important</span>}
                    </p>
                    <h3 className="text-sm font-bold text-[#0B1528] mt-1">{n.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap break-words">{n.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditNotice(n)}
                      className="p-2 text-slate-400 hover:text-[#1D4ED8] cursor-pointer"
                      aria-label="Edit notice"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteNotice(n.id).then(() => flash('Notice removed.'))}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Delete notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateOrUpdateCourse}
              className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1528]">
                  {editingCourseId ? 'Edit Course' : 'Add New Course'}
                </h2>
                {editingCourseId && (
                  <button
                    type="button"
                    onClick={resetCourseForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="Course title"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={courseTrack}
                  onChange={(e) => setCourseTrack(e.target.value as TrackName)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {TRACKS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
                <select
                  value={courseDiff}
                  onChange={(e) => setCourseDiff(e.target.value as Difficulty)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="text"
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  placeholder="Duration (e.g. 5 hrs)"
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Short course description"
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />

              {/* Lessons Builder */}
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-bold text-[#0B1528]">Lessons ({courseLessons.length})</p>
                {courseLessons.map((les, idx) => (
                  <div key={les.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <span className="truncate font-medium text-slate-700">
                      {idx + 1}. {les.title} ({les.duration})
                    </span>
                    <button
                      type="button"
                      onClick={() => setCourseLessons((prev) => prev.filter((l) => l.id !== les.id))}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Remove lesson"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Lesson title"
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="20 min"
                    value={newLessonDuration}
                    onChange={(e) => setNewLessonDuration(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Lesson summary"
                    value={newLessonSummary}
                    onChange={(e) => setNewLessonSummary(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddLesson}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Lesson
                  </button>
                </div>
              </div>

              {/* Quiz Builder */}
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-bold text-[#0B1528]">Quiz Questions ({courseQuiz.length})</p>
                {courseQuiz.map((q, idx) => (
                  <div key={q.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <span className="truncate font-medium text-slate-700">
                      Q{idx + 1}. {q.question}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCourseQuiz((prev) => prev.filter((item) => item.id !== q.id))}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Remove quiz question"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  placeholder="Quiz question"
                  value={newQuizQ}
                  onChange={(e) => setNewQuizQ(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Option 1" value={newQuizA} onChange={(e) => setNewQuizA(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
                  <input type="text" placeholder="Option 2" value={newQuizB} onChange={(e) => setNewQuizB(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
                  <input type="text" placeholder="Option 3 (optional)" value={newQuizC} onChange={(e) => setNewQuizC(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
                  <input type="text" placeholder="Option 4 (optional)" value={newQuizD} onChange={(e) => setNewQuizD(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={newQuizCorrect}
                    onChange={(e) => setNewQuizCorrect(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value={0}>Correct: Option 1</option>
                    <option value={1}>Correct: Option 2</option>
                    <option value={2}>Correct: Option 3</option>
                    <option value={3}>Correct: Option 4</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddQuiz}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#0B1528] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                {editingCourseId ? 'Update Course' : 'Add Course'}
              </button>
            </form>

            <div className="lg:col-span-6 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {c.track} · {c.difficulty} · {c.duration}
                    </p>
                    <h3 className="text-sm font-bold text-[#0B1528] truncate mt-0.5">{c.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.lessons.length} lessons · {c.quiz.length} quiz questions
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditCourse(c)}
                      className="p-2 text-slate-400 hover:text-[#1D4ED8] cursor-pointer"
                      aria-label={`Edit ${c.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCourseRecord(c.id).then(() => flash('Course deleted.'))}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${c.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'hardware' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateOrUpdateHardware}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1528]">
                  {editingHwId ? 'Edit Hardware Guide' : 'Add Hardware Component Guide'}
                </h2>
                {editingHwId && (
                  <button
                    type="button"
                    onClick={resetHardwareForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Component name"
                  value={hwName}
                  onChange={(e) => setHwName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
                <select
                  value={hwCat}
                  onChange={(e) => setHwCat(e.target.value as HardwareCategory)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {HARDWARE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Summary and what it does"
                value={hwSummary}
                onChange={(e) => setHwSummary(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="Beginner learning note"
                value={hwNotes}
                onChange={(e) => setHwNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                {editingHwId ? 'Update Hardware Guide' : 'Save Hardware Guide'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              {hardware.map((h) => (
                <div
                  key={h.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#059669]">{h.category}</p>
                    <h3 className="text-sm font-bold text-[#0B1528] mt-0.5">{h.name}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{h.summary}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditHardware(h)}
                      className="p-2 text-slate-400 hover:text-[#1D4ED8] cursor-pointer"
                      aria-label={`Edit ${h.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteHardwareRecord(h.id).then(() => flash('Hardware guide removed.'))}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${h.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'library' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateOrUpdateResource}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 self-start"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1528]">
                  {editingLibId ? 'Edit Study Resource' : 'Add Study Resource'}
                </h2>
                {editingLibId && (
                  <button
                    type="button"
                    onClick={resetLibraryForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="Resource title"
                value={libTitle}
                onChange={(e) => setLibTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={libType}
                  onChange={(e) => setLibType(e.target.value as MediaType)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="PDF Notes">PDF Notes</option>
                  <option value="Diagram">Diagram</option>
                  <option value="Video Lesson">Video Lesson</option>
                  <option value="Study Guide">Study Guide</option>
                  <option value="Image">Image</option>
                </select>
                <select
                  value={libTrack}
                  onChange={(e) => setLibTrack(e.target.value as TrackName)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {TRACKS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Short description"
                value={libDesc}
                onChange={(e) => setLibDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Study notes / downloadable content (optional)"
                value={libPreview}
                onChange={(e) => setLibPreview(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="url"
                placeholder="Optional download URL (https://...)"
                value={libUrl}
                onChange={(e) => setLibUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                {editingLibId ? 'Update Resource' : 'Add Resource'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {library.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {item.type} · {item.track}
                    </p>
                    <h3 className="text-sm font-bold text-[#0B1528] mt-1">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditLibrary(item)}
                      className="p-2 text-slate-400 hover:text-[#1D4ED8] cursor-pointer"
                      aria-label="Edit resource"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteLibraryResource(item.id).then(() => flash('Resource removed.'))}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Delete resource"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tickets' && (
          <div className="space-y-4">
            {mergedTickets.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No support tickets submitted yet.
              </div>
            ) : (
              mergedTickets.map((tk) => (
                <TicketAdminCard
                  key={tk.id}
                  ticket={tk}
                  onUpdate={async (status, reply) => {
                    await updateTicketStatus(tk, status, reply);
                    setServerTickets((prev) =>
                      prev.map((x) => (x.id === tk.id ? { ...x, status, adminReply: reply } : x)),
                    );
                    flash('Ticket updated.');
                  }}
                  onDelete={async () => {
                    await deleteTicketItem(tk.id);
                    setServerTickets((prev) => prev.filter((x) => x.id !== tk.id));
                    flash('Ticket deleted.');
                  }}
                />
              ))
            )}
          </div>
        )}

        {tab === 'feedback' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Total Reviews</p>
                <p className="text-2xl font-extrabold text-[#0B1528] tabular-nums">{feedbackList.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Average Rating</p>
                <p className="text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {feedbackList.length > 0 ? `${feedbackAvg.toFixed(1)} / 5` : '—'}
                </p>
              </div>
            </div>

            {feedbackList.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No learner feedback submitted yet.
              </div>
            ) : (
              feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-0.5 text-[#1D4ED8]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className="w-3.5 h-3.5"
                            fill={star <= fb.rating ? 'currentColor' : 'none'}
                          />
                        ))}
                      </span>
                      <span className="font-semibold text-[#059669]">{fb.category}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <time className="text-slate-500 tabular-nums">
                        {new Date(fb.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <p className="text-sm font-bold text-[#0B1528]">
                      {fb.name}{' '}
                      {fb.email && (
                        <span className="text-xs font-normal text-slate-500">({fb.email})</span>
                      )}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">{fb.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await deleteFeedbackItem(fb.id);
                      if (res.ok) {
                        setFeedbackList((prev) => {
                          const next = prev.filter((item) => item.id !== fb.id);
                          const avg =
                            next.length > 0
                              ? Number((next.reduce((s, x) => s + x.rating, 0) / next.length).toFixed(1))
                              : 0;
                          setFeedbackAvg(avg);
                          return next;
                        });
                        flash('Feedback removed.');
                      } else {
                        flash(res.error || 'Could not remove feedback.');
                      }
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer shrink-0"
                    aria-label="Delete feedback"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'subscribers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
              <div>
                <h2 className="text-lg font-bold text-[#0B1528]">Newsletter Subscribers</h2>
                <p className="text-xs text-slate-500">
                  {subscribers.length} {subscribers.length === 1 ? 'subscriber' : 'subscribers'} saved on the server.
                </p>
              </div>
              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportSubscribersCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>

            {subscribers.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No newsletter subscribers yet.
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {subscribers.map((sub) => (
                  <div key={sub.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1528] truncate">{sub.email}</p>
                        <p className="text-xs text-slate-500">
                          Language: {sub.language.toUpperCase()} · {new Date(sub.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await deleteNewsletterSubscriber(sub.id);
                        if (res.ok) {
                          setSubscribers((prev) => prev.filter((x) => x.id !== sub.id));
                          flash('Subscriber removed.');
                        } else {
                          flash(res.error || 'Could not remove subscriber.');
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Remove ${sub.email}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'admins' && (
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterAdmin}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0B1528]">Grant Admin Access (Register Gmail)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Register another team member&apos;s Name and Gmail address so they can sign in under Admin Login using the academy&apos;s Admin Authorization ID.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Full Name (e.g. Rahul Roy)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Gmail Address (e.g. name@gmail.com)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={adminActionBusy || !newAdminName.trim() || !newAdminEmail.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1528] text-white text-sm font-semibold hover:bg-[#13223E] disabled:opacity-50 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  {adminActionBusy ? 'Registering...' : 'Grant Admin Access'}
                </button>
              </div>

              {adminAccessError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {adminAccessError}
                </p>
              )}
            </form>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0B1528]">
                  Authorized Administrators ({authorizedAdmins.length})
                </h3>
                <span className="text-xs text-slate-500">Protected owners cannot be removed</span>
              </div>
              <div className="divide-y divide-slate-100">
                {authorizedAdmins.map((admin) => {
                  const isSelf =
                    Boolean(adminIdentity?.email) &&
                    adminIdentity?.email.toLowerCase() === admin.email.toLowerCase();
                  const canRemove = !admin.protected && !isSelf;
                  const roleLabel =
                    admin.role === 'owner'
                      ? 'Owner'
                      : admin.role === 'co-owner'
                        ? 'Co-Owner'
                        : 'Admin';
                  return (
                    <div
                      key={admin.email}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#0B1528] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {admin.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-[#0B1528] truncate">
                              {admin.name}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                admin.role === 'owner'
                                  ? 'bg-blue-100 text-[#1D4ED8]'
                                  : admin.role === 'co-owner'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {roleLabel}
                            </span>
                            {isSelf && (
                              <span className="text-[11px] font-semibold text-[#1D4ED8]">(You)</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 truncate">{admin.email}</p>
                          <p className="text-[11px] text-slate-400">
                            Added by: {admin.addedBy} · {new Date(admin.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {canRemove ? (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await removeAuthorizedAdmin(admin.email);
                            if (res.ok && res.items) {
                              setAuthorizedAdmins(res.items);
                              flash(`Revoked admin access for ${admin.email}.`);
                            } else {
                              flash(res.error || 'Could not remove admin.');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer self-start sm:self-center shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Access
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">
                          {admin.protected ? 'Protected Core Admin' : 'Active Session'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TicketAdminCard({
  ticket,
  onUpdate,
  onDelete,
}: {
  ticket: SupportTicket;
  onUpdate: (status: SupportTicket['status'], reply: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [status, setStatus] = useState<SupportTicket['status']>(ticket.status);
  const [reply, setReply] = useState(ticket.adminReply);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          <strong className="text-[#0B1528]">{ticket.name}</strong> ({ticket.email}) · {ticket.category}
          {ticket.ownerId === 'guest' && <span className="ml-2 text-[#059669] font-semibold">· Guest</span>}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#1D4ED8]">{ticket.status}</span>
          <button
            type="button"
            onClick={() => void onDelete()}
            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
            aria-label="Delete ticket"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <h3 className="text-base font-bold text-[#0B1528]">{ticket.subject}</h3>
      <p className="text-sm text-slate-600">{ticket.message}</p>
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as SupportTicket['status'])}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="Open">Open</option>
          <option value="In Review">In Review</option>
          <option value="Resolved">Resolved</option>
        </select>
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Admin reply message..."
          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs"
        />
        <button
          type="button"
          onClick={() => void onUpdate(status, reply)}
          className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
        >
          Update Ticket
        </button>
      </div>
    </div>
  );
}
