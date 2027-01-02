import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  emailToAdminKey,
  isAdminEmail,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { INITIAL_COURSES } from '../data/courses';
import { INITIAL_HARDWARE } from '../data/hardware';
import { apiFetch } from '../lib/api';
import {
  DEFAULT_ANNOUNCEMENT,
  INITIAL_LIBRARY_ITEMS,
  INITIAL_NOTICES,
} from '../data/platformData';
import { TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import {
  ActiveLearner,
  AnnouncementItem,
  AuthorizedAdminRecord,
  CertificateRecord,
  CmsOverrides,
  Course,
  FeedbackItem,
  HardwareComponent,
  Language,
  MediaResourceItem,
  NewsletterSubscriber,
  NoticeItem,
  RoutePage,
  SectionUploadItem,
  StudentAccountSession,
  SupportTicket,
  TrackName,
  UploadSection,
  UserProgressState,
} from '../types';

const STORAGE_LANG_KEY = 'looper_language_v1';
const STORAGE_PROGRESS_KEY = 'looper_demo_progress_v1';
const STORAGE_TICKETS_KEY = 'looper_demo_tickets_v1';
const STORAGE_ADMIN_OVERRIDES_KEY = 'looper_admin_local_v1';

const DEFAULT_PROGRESS: UserProgressState = {
  enrolledCourses: [],
  savedCourses: [],
  completedLessons: [],
  quizScores: {},
  certificates: [],
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
};

interface LocalAdminOverrides {
  announcement?: AnnouncementItem;
  notices?: NoticeItem[];
  library?: MediaResourceItem[];
  customCourses?: Course[];
  deletedCourseIds?: string[];
  customHardware?: HardwareComponent[];
  deletedHardwareIds?: string[];
  leadershipPhotos?: Record<string, string>;
}

interface AppContextValue {
  // Navigation
  page: RoutePage;
  selectedCourseId: string | null;
  selectedHardwareId: string | null;
  courseFilterTrack: TrackName | 'All';
  navigate: (page: RoutePage, opts?: { courseId?: string; hardwareId?: string; track?: TrackName | 'All' }) => void;

  // Language
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;

  // Auth
  user: User | null;
  studentSession: StudentAccountSession | null;
  activeLearner: ActiveLearner | null;
  authReady: boolean;
  isAdmin: boolean;
  adminIdentity: { name: string; email: string } | null;
  firebaseAdmin: boolean;
  adminAuthMode: 'env' | 'claimed' | 'setup_required' | 'unknown';
  authError: string | null;
  loginRoleTab: 'student' | 'admin';
  setLoginRoleTab: (role: 'student' | 'admin') => void;
  signInWithGoogle: () => Promise<void>;
  signInAsRole: (role: 'student' | 'admin') => Promise<void>;
  signInStudentWithEmail: (name: string, email: string) => Promise<{ ok: boolean; error?: string }>;
  verifyAdminAuthId: (
    name: string,
    email: string,
    authorizationId: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  setupAdminAuthId: (
    name: string,
    email: string,
    authorizationId: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  fetchAuthorizedAdmins: () => Promise<AuthorizedAdminRecord[] | null>;
  registerAuthorizedAdmin: (
    name: string,
    email: string,
  ) => Promise<{ ok: boolean; items?: AuthorizedAdminRecord[]; error?: string }>;
  removeAuthorizedAdmin: (
    email: string,
  ) => Promise<{ ok: boolean; items?: AuthorizedAdminRecord[]; error?: string }>;
  lockAdminSession: () => void;
  signOutUser: () => Promise<void>;

  // Server health config
  aiConfigured: boolean;
  codeExecConfigured: boolean;
  contactEmail: string;

  // Catalog & CMS content
  announcement: AnnouncementItem;
  announcementDismissed: boolean;
  dismissAnnouncement: () => void;
  notices: NoticeItem[];
  courses: Course[];
  hardware: HardwareComponent[];
  library: MediaResourceItem[];
  tickets: SupportTicket[];

  // Progress
  progress: UserProgressState;
  enrollCourse: (courseId: string) => void;
  toggleSaveCourse: (courseId: string) => void;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;
  recordQuizScore: (courseId: string, score: number) => void;

  // Admin & Ticket mutations
  saveAnnouncement: (message: string, active: boolean) => Promise<void>;
  saveNotice: (notice: NoticeItem) => Promise<void>;
  deleteNotice: (id: string) => Promise<void>;
  addCourseRecord: (course: Omit<Course, 'lessons' | 'quiz'> & { lessons?: Course['lessons']; quiz?: Course['quiz'] }) => Promise<void>;
  deleteCourseRecord: (id: string) => Promise<void>;
  addLibraryResource: (resource: MediaResourceItem) => Promise<void>;
  deleteLibraryResource: (id: string) => Promise<void>;
  addHardwareRecord: (component: HardwareComponent) => Promise<void>;
  deleteHardwareRecord: (id: string) => Promise<void>;
  submitTicket: (ticket: { name: string; email: string; category: SupportTicket['category']; subject: string; message: string }) => Promise<void>;
  updateTicketStatus: (ticket: SupportTicket, status: SupportTicket['status'], adminReply: string) => Promise<void>;
  deleteTicketItem: (id: string) => Promise<void>;
  fetchAdminTickets: () => Promise<SupportTicket[] | null>;
  fetchAdminNewsletter: () => Promise<NewsletterSubscriber[] | null>;
  deleteNewsletterSubscriber: (id: string) => Promise<{ ok: boolean; error?: string }>;
  subscribeNewsletter: (email: string) => Promise<{ ok: boolean; message: string }>;

  // Section media & document uploads
  sectionUploads: SectionUploadItem[];
  refreshSectionUploads: () => Promise<void>;
  uploadSectionFile: (input: {
    file: File;
    section: UploadSection;
    targetId?: string;
    title?: string;
    description?: string;
  }) => Promise<{ ok: boolean; item?: SectionUploadItem; error?: string }>;
  deleteSectionFile: (id: string) => Promise<{ ok: boolean; error?: string }>;
  fetchAdminFeedback: () => Promise<{ items: FeedbackItem[]; total: number; averageRating: number } | null>;
  deleteFeedbackItem: (id: string) => Promise<{ ok: boolean; error?: string }>;

  // Leadership profile photos
  leadershipPhotos: Record<string, string>;
  uploadLeadershipPhoto: (email: string, file: File) => Promise<{ ok: boolean; photoUrl?: string; error?: string }>;
  resetLeadershipPhoto: (email: string) => Promise<{ ok: boolean; error?: string }>;

  // AI Tutor drawer
  tutorOpen: boolean;
  tutorContext: string | null;
  tutorInitialPrompt: string | null;
  openTutor: (opts?: { context?: string; prompt?: string }) => void;
  closeTutor: () => void;
  clearTutorInitialPrompt: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<RoutePage>('home');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedHardwareId, setSelectedHardwareId] = useState<string | null>(null);
  const [courseFilterTrack, setCourseFilterTrack] = useState<TrackName | 'All'>('All');

  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_LANG_KEY);
    return stored === 'bn' || stored === 'hi' ? stored : 'en';
  });

  const [user, setUser] = useState<User | null>(null);
  const [studentSession, setStudentSession] = useState<StudentAccountSession | null>(null);
  const [studentAuthToken, setStudentAuthToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminAuthToken, setAdminAuthToken] = useState<string | null>(null);
  const [adminIdentity, setAdminIdentity] = useState<{ name: string; email: string } | null>(null);
  const [adminAuthMode, setAdminAuthMode] = useState<'env' | 'claimed' | 'setup_required' | 'unknown'>('unknown');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginRoleTab, setLoginRoleTab] = useState<'student' | 'admin'>('student');

  const [aiConfigured, setAiConfigured] = useState(false);
  const [codeExecConfigured, setCodeExecConfigured] = useState(false);
  const [contactEmail, setContactEmail] = useState('suryapan.sp1729@gmail.com');

  const [announcement, setAnnouncement] = useState<AnnouncementItem>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.announcement ?? DEFAULT_ANNOUNCEMENT;
  });
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const [notices, setNotices] = useState<NoticeItem[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.notices ?? INITIAL_NOTICES;
  });
  const [customCourses, setCustomCourses] = useState<Course[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.customCourses ?? [];
  });
  const [deletedCourseIds, setDeletedCourseIds] = useState<string[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.deletedCourseIds ?? [];
  });
  const [customHardware, setCustomHardware] = useState<HardwareComponent[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.customHardware ?? [];
  });
  const [deletedHardwareIds, setDeletedHardwareIds] = useState<string[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.deletedHardwareIds ?? [];
  });
  const [library, setLibrary] = useState<MediaResourceItem[]>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.library ?? INITIAL_LIBRARY_ITEMS;
  });
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadJson<SupportTicket[]>(STORAGE_TICKETS_KEY, []),
  );
  const [sectionUploads, setSectionUploads] = useState<SectionUploadItem[]>([]);
  const [leadershipPhotos, setLeadershipPhotos] = useState<Record<string, string>>(() => {
    const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
    return local.leadershipPhotos ?? {};
  });

  const [progress, setProgress] = useState<UserProgressState>(() =>
    loadJson<UserProgressState>(STORAGE_PROGRESS_KEY, DEFAULT_PROGRESS),
  );

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState<string | null>(null);
  const [tutorInitialPrompt, setTutorInitialPrompt] = useState<string | null>(null);

  // Track authoritative server CMS overrides so Firestore public reads never clobber fresh admin edits/deletes
  const serverCmsRef = React.useRef<{
    loaded: boolean;
    hasAnnouncement: boolean;
    noticeIds: Set<string>;
    deletedNoticeIds: Set<string>;
    courseIds: Set<string>;
    deletedCourseIds: Set<string>;
    hardwareIds: Set<string>;
    deletedHardwareIds: Set<string>;
    libraryIds: Set<string>;
    deletedLibraryIds: Set<string>;
  }>({
    loaded: false,
    hasAnnouncement: false,
    noticeIds: new Set(),
    deletedNoticeIds: new Set(),
    courseIds: new Set(),
    deletedCourseIds: new Set(),
    hardwareIds: new Set(),
    deletedHardwareIds: new Set(),
    libraryIds: new Set(),
    deletedLibraryIds: new Set(),
  });

  // Merge core catalog with admin-created courses and apply deletions
  const courses = useMemo(() => {
    const hidden = new Set(deletedCourseIds);
    const byId = new Map<string, Course>();
    INITIAL_COURSES.forEach((c) => {
      if (!hidden.has(c.id)) byId.set(c.id, c);
    });
    customCourses.forEach((c) => {
      if (!hidden.has(c.id)) byId.set(c.id, c);
    });
    return Array.from(byId.values());
  }, [customCourses, deletedCourseIds]);

  const hardware = useMemo(() => {
    const hidden = new Set(deletedHardwareIds);
    const byId = new Map<string, HardwareComponent>();
    INITIAL_HARDWARE.forEach((h) => {
      if (!hidden.has(h.id)) byId.set(h.id, h);
    });
    customHardware.forEach((h) => {
      if (!hidden.has(h.id)) byId.set(h.id, h);
    });
    return Array.from(byId.values());
  }, [customHardware, deletedHardwareIds]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const navigate = useCallback(
    (
      nextPage: RoutePage,
      opts?: { courseId?: string; hardwareId?: string; track?: TrackName | 'All' },
    ) => {
      if (opts?.courseId !== undefined) setSelectedCourseId(opts.courseId);
      if (opts?.hardwareId !== undefined) setSelectedHardwareId(opts.hardwareId);
      if (opts?.track !== undefined) setCourseFilterTrack(opts.track);
      setPage(nextPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  // Check server configuration once on mount
  useEffect(() => {
    apiFetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiConfigured?: boolean; codeExecConfigured?: boolean; contactEmail?: string } | null) => {
        if (!data) return;
        setAiConfigured(Boolean(data.aiConfigured));
        setCodeExecConfigured(Boolean(data.codeExecConfigured));
        if (data.contactEmail) setContactEmail(data.contactEmail);
      })
      .catch(() => {
        // Leave safe defaults
      });

    apiFetch('/api/admin/auth-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { mode?: 'env' | 'claimed' | 'setup_required' } | null) => {
        if (data?.mode) setAdminAuthMode(data.mode);
      })
      .catch(() => {
        setAdminAuthMode('unknown');
      });

    apiFetch('/api/uploads')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: SectionUploadItem[] } | null) => {
        if (Array.isArray(data?.items)) setSectionUploads(data.items);
      })
      .catch(() => {
        // Keep empty list on error
      });

    // Load server-persisted CMS overrides so all visitors see admin updates across devices
    apiFetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((cms: CmsOverrides | null) => {
        if (!cms) return;
        serverCmsRef.current = {
          loaded: true,
          hasAnnouncement: Boolean(cms.announcement),
          noticeIds: new Set((cms.notices || []).map((n) => n.id)),
          deletedNoticeIds: new Set(cms.deletedNoticeIds || []),
          courseIds: new Set((cms.customCourses || []).map((c) => c.id)),
          deletedCourseIds: new Set(cms.deletedCourseIds || []),
          hardwareIds: new Set((cms.customHardware || []).map((h) => h.id)),
          deletedHardwareIds: new Set(cms.deletedHardwareIds || []),
          libraryIds: new Set((cms.library || []).map((r) => r.id)),
          deletedLibraryIds: new Set(cms.deletedLibraryIds || []),
        };
        if (cms.announcement) setAnnouncement(cms.announcement);
        if (Array.isArray(cms.notices) || Array.isArray(cms.deletedNoticeIds)) {
          const hidden = new Set(cms.deletedNoticeIds || []);
          const byId = new Map<string, NoticeItem>();
          INITIAL_NOTICES.forEach((n) => {
            if (!hidden.has(n.id)) byId.set(n.id, n);
          });
          (cms.notices || []).forEach((n) => {
            if (!hidden.has(n.id)) byId.set(n.id, n);
          });
          setNotices(Array.from(byId.values()).sort((a, b) => b.date.localeCompare(a.date)));
        }
        if (Array.isArray(cms.customCourses)) setCustomCourses(cms.customCourses);
        if (Array.isArray(cms.deletedCourseIds)) setDeletedCourseIds(cms.deletedCourseIds);
        if (Array.isArray(cms.customHardware)) setCustomHardware(cms.customHardware);
        if (Array.isArray(cms.deletedHardwareIds)) setDeletedHardwareIds(cms.deletedHardwareIds);
        if (Array.isArray(cms.library) || Array.isArray(cms.deletedLibraryIds)) {
          const hidden = new Set(cms.deletedLibraryIds || []);
          const byId = new Map<string, MediaResourceItem>();
          INITIAL_LIBRARY_ITEMS.forEach((r) => {
            if (!hidden.has(r.id)) byId.set(r.id, r);
          });
          (cms.library || []).forEach((r) => {
            if (!hidden.has(r.id)) byId.set(r.id, r);
          });
          setLibrary(Array.from(byId.values()));
        }
        if (cms.leadershipPhotos && typeof cms.leadershipPhotos === 'object') {
          setLeadershipPhotos(cms.leadershipPhotos);
          const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
          localStorage.setItem(
            STORAGE_ADMIN_OVERRIDES_KEY,
            JSON.stringify({ ...local, leadershipPhotos: cms.leadershipPhotos }),
          );
        }
      })
      .catch(() => {
        // Keep defaults/local overrides
      });

    // Check status updates for any guest tickets saved in this browser
    const localTickets = loadJson<SupportTicket[]>(STORAGE_TICKETS_KEY, []);
    if (localTickets.length > 0) {
      const ids = localTickets.slice(0, 25).map((t) => encodeURIComponent(t.id)).join(',');
      apiFetch(`/api/tickets/lookup?ids=${ids}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { items?: Array<{ id: string; status: SupportTicket['status']; adminReply: string; updatedAt: string }> } | null) => {
          if (!data?.items?.length) return;
          const patch = new Map(data.items.map((x) => [x.id, x]));
          setTickets((prev) => {
            const next = prev.map((tk) => {
              const p = patch.get(tk.id);
              return p ? { ...tk, status: p.status, adminReply: p.adminReply, updatedAt: p.updatedAt } : tk;
            });
            try {
              localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        })
        .catch(() => {
          // ignore
        });
    }
  }, []);

  // Auth readiness listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const verifiedEmail = Boolean(currentUser.emailVerified && isAdminEmail(currentUser.email));
      let adminFlag = verifiedEmail;

      if (!adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          adminFlag = adminDoc.exists();
        } catch {
          adminFlag = false;
        }
      }
      if (!adminFlag && currentUser.emailVerified && currentUser.email) {
        try {
          const authDoc = await getDoc(doc(db, 'authorizedAdmins', emailToAdminKey(currentUser.email)));
          adminFlag = authDoc.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public Firestore overlays cleanly (bounded one-time reads, zero auto-seeding writes)
  useEffect(() => {
    let active = true;
    async function loadPublicOverlays() {
      try {
        const annSnap = await getDocs(query(collection(db, 'announcements'), limit(5)));
        if (active && !annSnap.empty && !serverCmsRef.current.hasAnnouncement) {
          const firstActive = annSnap.docs
            .map((d) => d.data() as AnnouncementItem)
            .find((a) => a.active);
          if (firstActive) setAnnouncement(firstActive);
        }
      } catch {
        // Keep defaults
      }

      try {
        const noticeSnap = await getDocs(
          query(collection(db, 'notices'), where('published', '==', true), limit(25)),
        );
        if (active && !noticeSnap.empty) {
          const cloudNotices = noticeSnap.docs.map((d) => d.data() as NoticeItem);
          const cmsMeta = serverCmsRef.current;
          setNotices((prev) => {
            const byId = new Map<string, NoticeItem>();
            prev.forEach((n) => byId.set(n.id, n));
            cloudNotices.forEach((n) => {
              if (!cmsMeta.deletedNoticeIds.has(n.id) && !cmsMeta.noticeIds.has(n.id)) {
                byId.set(n.id, n);
              }
            });
            return Array.from(byId.values()).sort((a, b) => b.date.localeCompare(a.date));
          });
        }
      } catch {
        // Keep defaults
      }

      try {
        const courseSnap = await getDocs(
          query(collection(db, 'courses'), where('published', '==', true), limit(30)),
        );
        if (active && !courseSnap.empty) {
          const cmsMeta = serverCmsRef.current;
          const loaded: Course[] = courseSnap.docs
            .map((d) => {
              const raw = d.data() as {
                id: string;
                title: string;
                track: TrackName;
                difficulty: Course['difficulty'];
                duration: string;
                description: string;
                outcomes: string[];
                projectTitle: string;
                projectSummary: string;
                lessons?: Course['lessons'];
                quiz?: Course['quiz'];
                published: boolean;
              };
              const safeLessons =
                Array.isArray(raw.lessons) && raw.lessons.length > 0
                  ? raw.lessons
                  : [
                      {
                        id: `${raw.id}-l1`,
                        title: `Chapter 1: Foundations of ${raw.title}`,
                        duration: '20 min',
                        summary: raw.description,
                        content: [raw.description],
                        exercise: `Outline a small practical scenario applying ${raw.title}.`,
                      },
                    ];
              return {
                id: raw.id,
                title: raw.title,
                track: raw.track,
                difficulty: raw.difficulty,
                duration: raw.duration,
                description: raw.description,
                accentTone: 'blue' as const,
                outcomes: raw.outcomes || [],
                lessons: safeLessons,
                quiz: Array.isArray(raw.quiz) ? raw.quiz : [],
                project: {
                  title: raw.projectTitle,
                  summary: raw.projectSummary,
                  steps: ['Review requirements', 'Implement baseline solution', 'Verify outputs'],
                },
                published: raw.published,
              };
            })
            .filter((c) => !cmsMeta.deletedCourseIds.has(c.id) && !cmsMeta.courseIds.has(c.id));
          if (loaded.length > 0) {
            setCustomCourses((prev) => {
              const byId = new Map<string, Course>();
              prev.forEach((c) => byId.set(c.id, c));
              loaded.forEach((c) => byId.set(c.id, c));
              return Array.from(byId.values());
            });
          }
        }
      } catch {
        // Keep defaults
      }

      try {
        const hwSnap = await getDocs(query(collection(db, 'hardware'), limit(30)));
        if (active && !hwSnap.empty) {
          const cmsMeta = serverCmsRef.current;
          const loaded = hwSnap.docs
            .map((d) => {
              const raw = d.data() as Omit<HardwareComponent, 'applications' | 'specs' | 'relatedCourseIds'>;
              return {
                ...raw,
                applications: ['Prototyping', 'Engineering education'],
                specs: [{ label: 'Category', value: raw.category }],
                relatedCourseIds: ['electronics-fundamentals'],
              };
            })
            .filter((h) => !cmsMeta.deletedHardwareIds.has(h.id) && !cmsMeta.hardwareIds.has(h.id));
          if (loaded.length > 0) {
            setCustomHardware((prev) => {
              const byId = new Map<string, HardwareComponent>();
              prev.forEach((h) => byId.set(h.id, h));
              loaded.forEach((h) => byId.set(h.id, h));
              return Array.from(byId.values());
            });
          }
        }
      } catch {
        // Keep defaults
      }

      try {
        const libSnap = await getDocs(query(collection(db, 'library'), limit(40)));
        if (active && !libSnap.empty) {
          const cmsMeta = serverCmsRef.current;
          const cloudLib = libSnap.docs.map((d) => d.data() as MediaResourceItem);
          setLibrary((prev) => {
            const byId = new Map<string, MediaResourceItem>();
            prev.forEach((r) => byId.set(r.id, r));
            cloudLib.forEach((r) => {
              if (!cmsMeta.deletedLibraryIds.has(r.id) && !cmsMeta.libraryIds.has(r.id)) {
                byId.set(r.id, r);
              }
            });
            return Array.from(byId.values());
          });
        }
      } catch {
        // Keep defaults
      }
    }

    if (authReady) {
      void loadPublicOverlays();
    }
    return () => {
      active = false;
    };
  }, [authReady]);

  // Load private user progress and tickets when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function loadUserData(uid: string) {
      const progressPath = `userProgress/${uid}`;
      try {
        const snap = await getDoc(doc(db, 'userProgress', uid));
        if (active && snap.exists()) {
          const data = snap.data() as Partial<UserProgressState>;
          setProgress({
            enrolledCourses: data.enrolledCourses ?? [],
            savedCourses: data.savedCourses ?? [],
            completedLessons: data.completedLessons ?? [],
            quizScores: data.quizScores ?? {},
            certificates: data.certificates ?? [],
            streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
            lastActiveDate: data.lastActiveDate ?? new Date().toISOString().slice(0, 10),
          });
        }
      } catch (err) {
        console.warn('Could not load cloud progress, falling back to local:', progressPath, err);
      }

      try {
        const ticketQuery = isAdmin
          ? query(collection(db, 'tickets'), limit(50))
          : query(collection(db, 'tickets'), where('ownerId', '==', uid), limit(30));
        const tSnap = await getDocs(ticketQuery);
        if (active) {
          const loadedTickets: SupportTicket[] = tSnap.docs.map((d) => {
            const raw = d.data() as Record<string, unknown>;
            return {
              id: String(raw.id || d.id),
              ownerId: String(raw.ownerId || ''),
              name: String(raw.name || ''),
              email: String(raw.email || ''),
              category: raw.category as SupportTicket['category'],
              subject: String(raw.subject || ''),
              message: String(raw.message || ''),
              status: (raw.status as SupportTicket['status']) || 'Open',
              adminReply: String(raw.adminReply || ''),
              createdAt:
                typeof raw.createdAt === 'object' && raw.createdAt !== null && 'toDate' in raw.createdAt
                  ? (raw.createdAt as { toDate: () => Date }).toDate().toISOString()
                  : new Date().toISOString(),
              updatedAt:
                typeof raw.updatedAt === 'object' && raw.updatedAt !== null && 'toDate' in raw.updatedAt
                  ? (raw.updatedAt as { toDate: () => Date }).toDate().toISOString()
                  : new Date().toISOString(),
            };
          });
          setTickets(loadedTickets);
        }
      } catch {
        // Leave local tickets visible
      }
    }

    void loadUserData(user.uid);
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin]);

  const persistProgress = useCallback(
    (next: UserProgressState) => {
      setProgress(next);
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (user && user.emailVerified) {
        const path = `userProgress/${user.uid}`;
        void setDoc(doc(db, 'userProgress', user.uid), {
          ownerId: user.uid,
          displayName: (user.displayName || 'PROPORIX Learner').slice(0, 100),
          enrolledCourses: next.enrolledCourses.slice(0, 100),
          savedCourses: next.savedCourses.slice(0, 100),
          completedLessons: next.completedLessons.slice(0, 400),
          quizScores: next.quizScores,
          certificates: next.certificates.slice(0, 100),
          streakDays: next.streakDays,
          lastActiveDate: next.lastActiveDate,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.WRITE, path));
      } else if (studentAuthToken) {
        void apiFetch('/api/student/progress', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${studentAuthToken}`,
          },
          body: JSON.stringify({ progress: next }),
        }).catch(() => {
          // Local copy already saved
        });
      }
    },
    [user, studentAuthToken],
  );

  const computeStreak = (prev: UserProgressState): { streakDays: number; lastActiveDate: string } => {
    const today = new Date().toISOString().slice(0, 10);
    if (prev.lastActiveDate === today) return { streakDays: prev.streakDays || 1, lastActiveDate: today };
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const streakDays = prev.lastActiveDate === yesterday ? (prev.streakDays || 0) + 1 : 1;
    return { streakDays, lastActiveDate: today };
  };

  const maybeIssueCertificate = useCallback(
    (state: UserProgressState, courseId: string): UserProgressState => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return state;
      const allLessonsDone =
        course.lessons.length > 0 &&
        course.lessons.every((l) => state.completedLessons.includes(l.id));
      const score = state.quizScores[courseId] ?? 0;
      const passedQuiz = course.quiz.length === 0 || score >= 60;
      const alreadyHas = state.certificates.some((c) => c.courseId === courseId);

      if (allLessonsDone && passedQuiz && !alreadyHas) {
        const cert: CertificateRecord = {
          courseId: course.id,
          courseTitle: course.title,
          learnerName: user?.displayName || studentSession?.name || 'PROPORIX Learner',
          issuedDate: new Date().toISOString().slice(0, 10),
          score,
          certificateId: `LPR-${course.id.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-5)}`,
        };
        return { ...state, certificates: [...state.certificates, cert] };
      }
      return state;
    },
    [courses, user, studentSession],
  );

  const enrollCourse = useCallback(
    (courseId: string) => {
      const next: UserProgressState = {
        ...progress,
        ...computeStreak(progress),
        enrolledCourses: progress.enrolledCourses.includes(courseId)
          ? progress.enrolledCourses
          : [...progress.enrolledCourses, courseId],
      };
      persistProgress(next);
    },
    [progress, persistProgress],
  );

  const toggleSaveCourse = useCallback(
    (courseId: string) => {
      const exists = progress.savedCourses.includes(courseId);
      const next: UserProgressState = {
        ...progress,
        savedCourses: exists
          ? progress.savedCourses.filter((id) => id !== courseId)
          : [...progress.savedCourses, courseId],
      };
      persistProgress(next);
    },
    [progress, persistProgress],
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, lessonId: string) => {
      const exists = progress.completedLessons.includes(lessonId);
      let next: UserProgressState = {
        ...progress,
        ...computeStreak(progress),
        enrolledCourses: progress.enrolledCourses.includes(courseId)
          ? progress.enrolledCourses
          : [...progress.enrolledCourses, courseId],
        completedLessons: exists
          ? progress.completedLessons.filter((id) => id !== lessonId)
          : [...progress.completedLessons, lessonId],
      };
      next = maybeIssueCertificate(next, courseId);
      persistProgress(next);
    },
    [progress, persistProgress, maybeIssueCertificate],
  );

  const recordQuizScore = useCallback(
    (courseId: string, score: number) => {
      const prevScore = progress.quizScores[courseId] ?? 0;
      let next: UserProgressState = {
        ...progress,
        ...computeStreak(progress),
        enrolledCourses: progress.enrolledCourses.includes(courseId)
          ? progress.enrolledCourses
          : [...progress.enrolledCourses, courseId],
        quizScores: {
          ...progress.quizScores,
          [courseId]: Math.max(prevScore, score),
        },
      };
      next = maybeIssueCertificate(next, courseId);
      persistProgress(next);
    },
    [progress, persistProgress, maybeIssueCertificate],
  );

  const formatGoogleAuthError = useCallback((err: unknown): string | null => {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/cancelled-popup-request') return null;
    if (code === 'auth/popup-closed-by-user') {
      return language === 'bn'
        ? 'Google লগইন পপআপ উইন্ডো সম্পন্ন হওয়ার আগেই বন্ধ হয়ে গেছে। অনুগ্রহ করে আবার চেষ্টা করুন, ব্রাউজারে পপআপ অনুমতি দিন, অথবা Email Login ব্যবহার করুন।'
        : language === 'hi'
          ? 'Google लॉगिन पॉपअप विंडो पूरा होने से पहले बंद हो गई। कृपया पुनः प्रयास करें, पॉपअप की अनुमति दें, या Email Login उपयोग करें।'
          : 'Google sign-in popup was closed before completing login. Please try again, allow popups in your browser, or use Email Login instead.';
    }
    if (code === 'auth/popup-blocked') {
      return language === 'bn'
        ? 'আপনার ব্রাউজার Google লগইন পপআপ ব্লক করেছে। পপআপ অনুমতি দিন অথবা Email Login ব্যবহার করুন।'
        : language === 'hi'
          ? 'आपके ब्राउज़र ने Google लॉगिन पॉपअप को ब्लॉक कर दिया है। पॉपअप अनुमति दें या Email Login का उपयोग करें।'
          : 'Your browser blocked the Google sign-in popup. Please allow popups or use Email Login instead.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'This app domain is not yet authorized in Firebase Console (Authentication > Settings > Authorized domains).';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error during Google sign-in. Please check your connection and try again.';
    }
    return err instanceof Error ? err.message : 'Unable to sign in.';
  }, [language]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatGoogleAuthError(err));
    }
  }, [formatGoogleAuthError]);

  const signInAsRole = useCallback(
    async (role: 'student' | 'admin') => {
      setAuthError(null);
      setLoginRoleTab(role);
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const signedInUser = cred.user;
        if (role === 'student') {
          setPage('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        // Admin role verification (verified email or Firestore admins/{uid} doc)
        let adminFlag = Boolean(signedInUser.emailVerified && isAdminEmail(signedInUser.email));
        if (!adminFlag) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', signedInUser.uid));
            adminFlag = adminDoc.exists();
          } catch {
            adminFlag = false;
          }
        }
        if (!adminFlag && signedInUser.emailVerified && signedInUser.email) {
          try {
            const authDoc = await getDoc(doc(db, 'authorizedAdmins', emailToAdminKey(signedInUser.email)));
            adminFlag = authDoc.exists();
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);
        if (adminFlag && adminAuthToken) {
          setPage('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (!adminAuthToken) {
          setAuthError(
            'Enter your Name, registered Gmail, and Admin Authorization ID above to unlock the Admin Workspace.',
          );
        }
      } catch (err) {
        setAuthError(formatGoogleAuthError(err));
      }
    },
    [adminAuthToken, formatGoogleAuthError],
  );

  const signInStudentWithEmail = useCallback(async (name: string, email: string) => {
    setAuthError(null);
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    try {
      const res = await apiFetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        student?: StudentAccountSession;
        progress?: UserProgressState;
        error?: string;
      };
      if (!res.ok || !data.token || !data.student) {
        return { ok: false, error: data.error || 'Could not sign in with email.' };
      }
      setStudentAuthToken(data.token);
      setStudentSession(data.student);
      if (data.progress) {
        setProgress(data.progress);
        try {
          localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(data.progress));
        } catch {
          // ignore
        }
      }
      setPage('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to sign in right now. Please try again.' };
    }
  }, []);

  const verifyAdminAuthId = useCallback(
    async (name: string, email: string, authorizationId: string) => {
      setAuthError(null);
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const trimmed = authorizationId.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid Gmail / email address.' };
      }
      if (!trimmed) {
        return { ok: false, error: 'Please enter the Admin Authorization ID.' };
      }
      try {
        const res = await apiFetch('/api/admin/verify-id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: cleanName, email: cleanEmail, authorizationId: trimmed }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          token?: string;
          admin?: { name: string; email: string };
          mode?: 'env' | 'claimed' | 'setup_required';
          error?: string;
        };
        if (data.mode) setAdminAuthMode(data.mode);
        if (!res.ok || !data.token) {
          return { ok: false, error: data.error || 'Invalid credentials.' };
        }
        setAdminAuthToken(data.token);
        setAdminIdentity(data.admin ?? { name: cleanName, email: cleanEmail });
        setPage('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to verify Admin login right now.' };
      }
    },
    [],
  );

  const setupAdminAuthId = useCallback(
    async (name: string, email: string, authorizationId: string) => {
      setAuthError(null);
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const trimmed = authorizationId.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid Gmail / email address.' };
      }
      if (trimmed.length < 6) {
        return { ok: false, error: 'Authorization ID must be at least 6 characters.' };
      }
      try {
        const res = await apiFetch('/api/admin/setup-id', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: cleanName, email: cleanEmail, authorizationId: trimmed }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          token?: string;
          admin?: { name: string; email: string };
          mode?: 'env' | 'claimed' | 'setup_required';
          error?: string;
        };
        if (data.mode) setAdminAuthMode(data.mode);
        if (!res.ok || !data.token) {
          return { ok: false, error: data.error || 'Could not configure Authorization ID.' };
        }
        setAdminAuthToken(data.token);
        setAdminIdentity(data.admin ?? { name: cleanName, email: cleanEmail });
        setPage('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to save Authorization ID right now.' };
      }
    },
    [],
  );

  const fetchAuthorizedAdmins = useCallback(async (): Promise<AuthorizedAdminRecord[] | null> => {
    if (!adminAuthToken) return null;
    try {
      const res = await apiFetch('/api/admin/admins', {
        headers: { Authorization: `Bearer ${adminAuthToken}` },
      });
      if (res.status === 401) {
        setAdminAuthToken(null);
        setAdminIdentity(null);
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as { items?: AuthorizedAdminRecord[] };
      return Array.isArray(data.items) ? data.items : [];
    } catch {
      return null;
    }
  }, [adminAuthToken]);

  const registerAuthorizedAdmin = useCallback(
    async (
      name: string,
      email: string,
    ): Promise<{ ok: boolean; items?: AuthorizedAdminRecord[]; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Admin session expired. Please sign in again.' };
      }
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      try {
        const res = await apiFetch('/api/admin/admins', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminAuthToken}`,
          },
          body: JSON.stringify({ name: cleanName, email: cleanEmail }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          items?: AuthorizedAdminRecord[];
          error?: string;
        };
        if (res.status === 401) {
          setAdminAuthToken(null);
          setAdminIdentity(null);
          return { ok: false, error: data.error || 'Admin session expired.' };
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not register admin.' };
        }
        // Best-effort sync to Firestore authorizedAdmins when verified Google Admin is connected
        if (isAdmin && user?.emailVerified && user.email) {
          const key = emailToAdminKey(cleanEmail);
          void setDoc(doc(db, 'authorizedAdmins', key), {
            email: cleanEmail,
            name: cleanName.slice(0, 100),
            role: 'admin',
            addedBy: user.email,
            updatedAt: serverTimestamp(),
          }).catch(() => {
            // Server registry already saved
          });
        }
        return { ok: true, items: data.items };
      } catch {
        return { ok: false, error: 'Network error while registering admin.' };
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const removeAuthorizedAdmin = useCallback(
    async (
      email: string,
    ): Promise<{ ok: boolean; items?: AuthorizedAdminRecord[]; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Admin session expired. Please sign in again.' };
      }
      const cleanEmail = email.trim().toLowerCase();
      try {
        const res = await apiFetch(`/api/admin/admins/${encodeURIComponent(cleanEmail)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          items?: AuthorizedAdminRecord[];
          error?: string;
        };
        if (res.status === 401) {
          setAdminAuthToken(null);
          setAdminIdentity(null);
          return { ok: false, error: data.error || 'Admin session expired.' };
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not revoke admin access.' };
        }
        if (isAdmin && user?.emailVerified) {
          const key = emailToAdminKey(cleanEmail);
          void deleteDoc(doc(db, 'authorizedAdmins', key)).catch(() => {
            // Server registry already updated
          });
        }
        return { ok: true, items: data.items };
      } catch {
        return { ok: false, error: 'Network error while removing admin access.' };
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const lockAdminSession = useCallback(() => {
    setAdminAuthToken(null);
    setAdminIdentity(null);
    setAuthError(null);
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setAdminAuthToken(null);
    setAdminIdentity(null);
    setStudentAuthToken(null);
    setStudentSession(null);
    await signOut(auth);
  }, []);

  // Admin & Ticket operations (sync to server API when adminAuthToken active, Firestore when Google Admin, plus localStorage backup)
  const saveAnnouncement = useCallback(
    async (message: string, active: boolean) => {
      const item: AnnouncementItem = { id: 'welcome-banner', message: message.slice(0, 240), active };
      setAnnouncement(item);
      setAnnouncementDismissed(false);
      const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
      localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, announcement: item }));
      if (adminAuthToken) {
        await apiFetch('/api/admin/cms/announcement', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify(item),
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        const path = 'announcements/welcome-banner';
        try {
          await setDoc(doc(db, 'announcements', 'welcome-banner'), {
            ...item,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const saveNotice = useCallback(
    async (notice: NoticeItem) => {
      const cleanId = notice.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || `notice-${Date.now()}`;
      const normalized: NoticeItem = { ...notice, id: cleanId };
      setNotices((prev) => {
        const next = [normalized, ...prev.filter((n) => n.id !== cleanId)].sort((a, b) =>
          b.date.localeCompare(a.date),
        );
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, notices: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch('/api/admin/cms/notices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify(normalized),
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        const path = `notices/${cleanId}`;
        try {
          await setDoc(doc(db, 'notices', cleanId), {
            id: normalized.id,
            title: normalized.title.slice(0, 160),
            category: normalized.category,
            date: normalized.date.slice(0, 32),
            description: normalized.description.slice(0, 1500),
            important: Boolean(normalized.important),
            published: Boolean(normalized.published),
            authorId: user.uid,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const deleteNotice = useCallback(
    async (id: string) => {
      setNotices((prev) => {
        const next = prev.filter((n) => n.id !== id);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, notices: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch(`/api/admin/cms/notices/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await deleteDoc(doc(db, 'notices', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `notices/${id}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const addCourseRecord = useCallback(
    async (course: Omit<Course, 'lessons' | 'quiz'> & { lessons?: Course['lessons']; quiz?: Course['quiz'] }) => {
      const cleanId = course.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || `course-${Date.now()}`;
      const newCourse: Course = {
        ...course,
        id: cleanId,
        published: true,
        lessons:
          course.lessons && course.lessons.length > 0
            ? course.lessons
            : [
                {
                  id: `${cleanId}-l1`,
                  title: `Chapter 1: Getting Started with ${course.title}`,
                  duration: '20 min',
                  summary: course.description,
                  content: [course.description],
                  exercise: `Outline a practical first step using ${course.title}.`,
                },
              ],
        quiz: course.quiz ?? [],
      };
      setDeletedCourseIds((prev) => {
        const nextDeleted = prev.filter((x) => x !== cleanId);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, deletedCourseIds: nextDeleted }));
        return nextDeleted;
      });
      setCustomCourses((prev) => {
        const next = [newCourse, ...prev.filter((c) => c.id !== cleanId)];
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, customCourses: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch('/api/admin/cms/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify(newCourse),
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await setDoc(doc(db, 'courses', cleanId), {
            id: cleanId,
            title: newCourse.title.slice(0, 160),
            track: newCourse.track,
            difficulty: newCourse.difficulty,
            duration: newCourse.duration.slice(0, 48),
            description: newCourse.description.slice(0, 1000),
            outcomes: newCourse.outcomes.slice(0, 12),
            projectTitle: newCourse.project.title.slice(0, 160),
            projectSummary: newCourse.project.summary.slice(0, 600),
            lessons: newCourse.lessons.slice(0, 25),
            quiz: newCourse.quiz.slice(0, 20),
            published: true,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `courses/${cleanId}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const deleteCourseRecord = useCallback(
    async (id: string) => {
      setCustomCourses((prev) => {
        const next = prev.filter((c) => c.id !== id);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, customCourses: next }));
        return next;
      });
      setDeletedCourseIds((prev) => {
        const next = prev.includes(id) ? prev : [...prev, id];
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, deletedCourseIds: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch(`/api/admin/cms/courses/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await deleteDoc(doc(db, 'courses', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `courses/${id}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const addLibraryResource = useCallback(
    async (resource: MediaResourceItem) => {
      const cleanId = resource.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || `res-${Date.now()}`;
      const normalized = { ...resource, id: cleanId };
      setLibrary((prev) => {
        const next = [normalized, ...prev.filter((r) => r.id !== cleanId)];
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, library: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch('/api/admin/cms/library', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify(normalized),
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await setDoc(doc(db, 'library', cleanId), {
            id: cleanId,
            title: normalized.title.slice(0, 160),
            type: normalized.type,
            track: normalized.track,
            description: normalized.description.slice(0, 800),
            downloadUrl: normalized.downloadUrl.slice(0, 500),
            durationOrSize: normalized.durationOrSize.slice(0, 48),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `library/${cleanId}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const deleteLibraryResource = useCallback(
    async (id: string) => {
      setLibrary((prev) => {
        const next = prev.filter((r) => r.id !== id);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, library: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch(`/api/admin/cms/library/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await deleteDoc(doc(db, 'library', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `library/${id}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const addHardwareRecord = useCallback(
    async (component: HardwareComponent) => {
      const cleanId = component.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || `hw-${Date.now()}`;
      const normalized = { ...component, id: cleanId };
      setDeletedHardwareIds((prev) => {
        const next = prev.filter((x) => x !== cleanId);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, deletedHardwareIds: next }));
        return next;
      });
      setCustomHardware((prev) => {
        const next = [normalized, ...prev.filter((h) => h.id !== cleanId)];
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, customHardware: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch('/api/admin/cms/hardware', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify(normalized),
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await setDoc(doc(db, 'hardware', cleanId), {
            id: cleanId,
            name: normalized.name.slice(0, 120),
            category: normalized.category,
            summary: normalized.summary.slice(0, 400),
            whatItDoes: normalized.whatItDoes.slice(0, 1000),
            howItWorks: normalized.howItWorks.slice(0, 1200),
            manufacturing: normalized.manufacturing.slice(0, 1000),
            learningNotes: normalized.learningNotes.slice(0, 1000),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `hardware/${cleanId}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const deleteHardwareRecord = useCallback(
    async (id: string) => {
      setCustomHardware((prev) => {
        const next = prev.filter((h) => h.id !== id);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, customHardware: next }));
        return next;
      });
      setDeletedHardwareIds((prev) => {
        const next = prev.includes(id) ? prev : [...prev, id];
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(STORAGE_ADMIN_OVERRIDES_KEY, JSON.stringify({ ...local, deletedHardwareIds: next }));
        return next;
      });
      if (adminAuthToken) {
        await apiFetch(`/api/admin/cms/hardware/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await deleteDoc(doc(db, 'hardware', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `hardware/${id}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const submitTicket = useCallback(
    async (input: {
      name: string;
      email: string;
      category: SupportTicket['category'];
      subject: string;
      message: string;
    }) => {
      const id = `tkt-${Date.now()}`;
      const now = new Date().toISOString();
      const ticket: SupportTicket = {
        id,
        ownerId: user?.uid || 'guest',
        name: input.name.trim().slice(0, 100),
        email: input.email.trim().slice(0, 160),
        category: input.category,
        subject: input.subject.trim().slice(0, 180),
        message: input.message.trim().slice(0, 2000),
        status: 'Open',
        adminReply: '',
        createdAt: now,
        updatedAt: now,
      };
      setTickets((prev) => {
        const next = [ticket, ...prev];
        localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(next));
        return next;
      });
      // Always persist to server so Admin Workspace sees guest AND signed-in tickets
      await apiFetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticket),
      }).catch(() => undefined);
      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'tickets', id), {
            id,
            ownerId: user.uid,
            name: ticket.name,
            email: ticket.email,
            category: ticket.category,
            subject: ticket.subject,
            message: ticket.message,
            status: 'Open',
            adminReply: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `tickets/${id}`);
        }
      }
    },
    [user],
  );

  const updateTicketStatus = useCallback(
    async (ticket: SupportTicket, status: SupportTicket['status'], adminReply: string) => {
      const updated: SupportTicket = {
        ...ticket,
        status,
        adminReply: adminReply.slice(0, 1500),
        updatedAt: new Date().toISOString(),
      };
      setTickets((prev) => prev.map((t) => (t.id === ticket.id ? updated : t)));
      if (adminAuthToken) {
        await apiFetch(`/api/admin/tickets/${encodeURIComponent(ticket.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminAuthToken}` },
          body: JSON.stringify({ status, adminReply: updated.adminReply }),
        }).catch(() => undefined);
      }
      if (isAdmin && user && ticket.ownerId !== 'guest' && ticket.ownerId !== 'local-demo') {
        try {
          await setDoc(
            doc(db, 'tickets', ticket.id),
            {
              status,
              adminReply: updated.adminReply,
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `tickets/${ticket.id}`);
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const deleteTicketItem = useCallback(
    async (id: string) => {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      if (adminAuthToken) {
        await apiFetch(`/api/tickets/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        }).catch(() => undefined);
      }
      if (isAdmin && user) {
        try {
          await deleteDoc(doc(db, 'tickets', id));
        } catch {
          // Non-blocking if ticket was guest/server-only
        }
      }
    },
    [adminAuthToken, isAdmin, user],
  );

  const fetchAdminTickets = useCallback(async (): Promise<SupportTicket[] | null> => {
    if (!adminAuthToken) return null;
    try {
      const res = await apiFetch('/api/admin/tickets', {
        headers: { Authorization: `Bearer ${adminAuthToken}` },
      });
      if (res.status === 401) {
        setAdminAuthToken(null);
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as { items?: SupportTicket[] };
      return Array.isArray(data.items) ? data.items : [];
    } catch {
      return null;
    }
  }, [adminAuthToken]);

  const fetchAdminNewsletter = useCallback(async (): Promise<NewsletterSubscriber[] | null> => {
    if (!adminAuthToken) return null;
    try {
      const res = await apiFetch('/api/admin/newsletter', {
        headers: { Authorization: `Bearer ${adminAuthToken}` },
      });
      if (res.status === 401) {
        setAdminAuthToken(null);
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as { items?: NewsletterSubscriber[] };
      return Array.isArray(data.items) ? data.items : [];
    } catch {
      return null;
    }
  }, [adminAuthToken]);

  const deleteNewsletterSubscriber = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace first.' };
      }
      try {
        const res = await apiFetch(`/api/newsletter/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired.' };
        }
        if (!res.ok) return { ok: false, error: data.error || 'Could not remove subscriber.' };
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while removing subscriber.' };
      }
    },
    [adminAuthToken],
  );

  const subscribeNewsletter = useCallback(
    async (rawEmail: string): Promise<{ ok: boolean; message: string }> => {
      const email = rawEmail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      try {
        const res = await apiFetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, language }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          return { ok: false, message: err.error || 'Could not complete subscription. Please check your email.' };
        }
      } catch {
        // Still allow Firestore/local persistence
      }
      try {
        const id = `sub-${Date.now()}`;
        await setDoc(doc(db, 'newsletter', id), {
          email,
          language,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking fallback
      }
      return { ok: true, message: TRANSLATIONS[language].sections.newsletterSuccess };
    },
    [language],
  );

  const refreshSectionUploads = useCallback(async () => {
    try {
      const res = await apiFetch('/api/uploads');
      if (!res.ok) return;
      const data = (await res.json()) as { items?: SectionUploadItem[] };
      if (Array.isArray(data.items)) setSectionUploads(data.items);
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const uploadSectionFile = useCallback(
    async (input: {
      file: File;
      section: UploadSection;
      targetId?: string;
      title?: string;
      description?: string;
    }): Promise<{ ok: boolean; item?: SectionUploadItem; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace with your Authorization ID first.' };
      }
      const fd = new FormData();
      fd.append('file', input.file);
      fd.append('section', input.section);
      if (input.targetId) fd.append('targetId', input.targetId);
      if (input.title) fd.append('title', input.title);
      if (input.description) fd.append('description', input.description);

      try {
        const res = await apiFetch('/api/uploads', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          item?: SectionUploadItem;
          error?: string;
        };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired. Please unlock again.' };
        }
        if (!res.ok || !data.item) {
          return { ok: false, error: data.error || 'Could not upload file.' };
        }
        setSectionUploads((prev) => [data.item!, ...prev.filter((x) => x.id !== data.item!.id)]);
        return { ok: true, item: data.item };
      } catch {
        return { ok: false, error: 'Network error while uploading file.' };
      }
    },
    [adminAuthToken],
  );

  const uploadLeadershipPhoto = useCallback(
    async (email: string, file: File): Promise<{ ok: boolean; photoUrl?: string; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace with your Authorization ID first.' };
      }
      const key = email.trim().toLowerCase();
      const fd = new FormData();
      fd.append('email', key);
      fd.append('file', file);
      try {
        const res = await apiFetch('/api/admin/cms/leadership-photo/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          photoUrl?: string;
          leadershipPhotos?: Record<string, string>;
          error?: string;
        };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired. Please unlock again.' };
        }
        if (!res.ok || !data.photoUrl) {
          return { ok: false, error: data.error || 'Could not update profile picture.' };
        }
        const nextMap = data.leadershipPhotos ?? { ...leadershipPhotos, [key]: data.photoUrl };
        setLeadershipPhotos(nextMap);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(
          STORAGE_ADMIN_OVERRIDES_KEY,
          JSON.stringify({ ...local, leadershipPhotos: nextMap }),
        );
        return { ok: true, photoUrl: data.photoUrl };
      } catch {
        return { ok: false, error: 'Network error while uploading profile picture.' };
      }
    },
    [adminAuthToken, leadershipPhotos],
  );

  const resetLeadershipPhoto = useCallback(
    async (email: string): Promise<{ ok: boolean; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace with your Authorization ID first.' };
      }
      const key = email.trim().toLowerCase();
      try {
        const res = await apiFetch(`/api/admin/cms/leadership-photo?email=${encodeURIComponent(key)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          leadershipPhotos?: Record<string, string>;
          error?: string;
        };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired. Please unlock again.' };
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not reset profile picture.' };
        }
        const nextMap =
          data.leadershipPhotos ??
          Object.fromEntries(Object.entries(leadershipPhotos).filter(([k]) => k !== key));
        setLeadershipPhotos(nextMap);
        const local = loadJson<LocalAdminOverrides>(STORAGE_ADMIN_OVERRIDES_KEY, {});
        localStorage.setItem(
          STORAGE_ADMIN_OVERRIDES_KEY,
          JSON.stringify({ ...local, leadershipPhotos: nextMap }),
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while resetting profile picture.' };
      }
    },
    [adminAuthToken, leadershipPhotos],
  );

  const deleteSectionFile = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace with your Authorization ID first.' };
      }
      try {
        const res = await apiFetch(`/api/uploads/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired. Please unlock again.' };
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not delete uploaded file.' };
        }
        setSectionUploads((prev) => prev.filter((item) => item.id !== id));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while deleting file.' };
      }
    },
    [adminAuthToken],
  );

  const fetchAdminFeedback = useCallback(async () => {
    if (!adminAuthToken) return null;
    try {
      const res = await apiFetch('/api/admin/feedback', {
        headers: { Authorization: `Bearer ${adminAuthToken}` },
      });
      if (res.status === 401) {
        setAdminAuthToken(null);
        return null;
      }
      if (!res.ok) return null;
      return (await res.json()) as { items: FeedbackItem[]; total: number; averageRating: number };
    } catch {
      return null;
    }
  }, [adminAuthToken]);

  const deleteFeedbackItem = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!adminAuthToken) {
        return { ok: false, error: 'Please unlock Admin Workspace first.' };
      }
      try {
        const res = await apiFetch(`/api/feedback/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminAuthToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (res.status === 401) {
          setAdminAuthToken(null);
          return { ok: false, error: data.error || 'Admin session expired.' };
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not remove feedback.' };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while deleting feedback.' };
      }
    },
    [adminAuthToken],
  );

  const openTutor = useCallback((opts?: { context?: string; prompt?: string }) => {
    setTutorContext(opts?.context ?? null);
    setTutorInitialPrompt(opts?.prompt ?? null);
    setTutorOpen(true);
  }, []);

  const closeTutor = useCallback(() => setTutorOpen(false), []);
  const clearTutorInitialPrompt = useCallback(() => setTutorInitialPrompt(null), []);

  const activeLearner: ActiveLearner | null = useMemo(() => {
    if (user) {
      return {
        name: user.displayName || user.email || 'PROPORIX Learner',
        email: user.email || '',
        provider: 'google',
      };
    }
    if (studentSession) {
      return {
        name: studentSession.name,
        email: studentSession.email,
        provider: 'email',
      };
    }
    return null;
  }, [user, studentSession]);

  const value: AppContextValue = {
    page,
    selectedCourseId,
    selectedHardwareId,
    courseFilterTrack,
    navigate,
    language,
    setLanguage,
    t: TRANSLATIONS[language],
    user,
    studentSession,
    activeLearner,
    authReady,
    isAdmin: Boolean(adminAuthToken),
    adminIdentity,
    firebaseAdmin: isAdmin,
    adminAuthMode,
    authError,
    loginRoleTab,
    setLoginRoleTab,
    signInWithGoogle,
    signInAsRole,
    signInStudentWithEmail,
    verifyAdminAuthId,
    setupAdminAuthId,
    fetchAuthorizedAdmins,
    registerAuthorizedAdmin,
    removeAuthorizedAdmin,
    lockAdminSession,
    signOutUser,
    aiConfigured,
    codeExecConfigured,
    contactEmail,
    announcement,
    announcementDismissed,
    dismissAnnouncement: () => setAnnouncementDismissed(true),
    notices,
    courses,
    hardware,
    library,
    tickets,
    progress,
    enrollCourse,
    toggleSaveCourse,
    toggleLessonComplete,
    recordQuizScore,
    saveAnnouncement,
    saveNotice,
    deleteNotice,
    addCourseRecord,
    deleteCourseRecord,
    addLibraryResource,
    deleteLibraryResource,
    addHardwareRecord,
    deleteHardwareRecord,
    submitTicket,
    updateTicketStatus,
    deleteTicketItem,
    fetchAdminTickets,
    fetchAdminNewsletter,
    deleteNewsletterSubscriber,
    subscribeNewsletter,
    sectionUploads,
    refreshSectionUploads,
    uploadSectionFile,
    deleteSectionFile,
    fetchAdminFeedback,
    deleteFeedbackItem,
    leadershipPhotos,
    uploadLeadershipPhoto,
    resetLeadershipPhoto,
    tutorOpen,
    tutorContext,
    tutorInitialPrompt,
    openTutor,
    closeTutor,
    clearTutorInitialPrompt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
