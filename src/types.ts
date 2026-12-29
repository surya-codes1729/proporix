export type Language = 'en' | 'bn' | 'hi';

export type RoutePage =
  | 'home'
  | 'courses'
  | 'course-detail'
  | 'hardware'
  | 'compiler'
  | 'ai-lab'
  | 'library'
  | 'notices'
  | 'dashboard'
  | 'admin'
  | 'login'
  | 'help-desk'
  | 'privacy'
  | 'terms';

export type TrackName =
  | 'Programming'
  | 'Artificial Intelligence'
  | 'Hardware & Electronics'
  | 'Robotics & Automation'
  | 'Cloud & Data';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type CompilerLanguage =
  | 'python'
  | 'cpp'
  | 'c'
  | 'javascript'
  | 'typescript'
  | 'java'
  | 'sql'
  | 'html';

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  content: string[];
  codeExample?: {
    language: CompilerLanguage;
    snippet: string;
  };
  exercise: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  title: string;
  track: TrackName;
  difficulty: Difficulty;
  duration: string;
  description: string;
  image?: string;
  accentTone: 'blue' | 'navy' | 'slate' | 'indigo' | 'teal';
  outcomes: string[];
  lessons: Lesson[];
  quiz: QuizQuestion[];
  project: {
    title: string;
    summary: string;
    steps: string[];
  };
  published?: boolean;
}

export type HardwareCategory =
  | 'Microcontrollers'
  | 'Sensors'
  | 'Computing'
  | 'Actuators'
  | 'PCB & Passives'
  | 'Robotics';

export interface HardwareComponent {
  id: string;
  name: string;
  category: HardwareCategory;
  image?: string;
  summary: string;
  whatItDoes: string;
  howItWorks: string;
  applications: string[];
  manufacturing: string;
  specs: { label: string; value: string }[];
  learningNotes: string;
  relatedCourseIds: string[];
}

export type NoticeCategory =
  | 'Platform Update'
  | 'New Course'
  | 'Lab Release'
  | 'Maintenance'
  | 'Event';

export interface NoticeItem {
  id: string;
  title: string;
  category: NoticeCategory;
  date: string;
  description: string;
  important: boolean;
  published: boolean;
  authorId?: string;
}

export interface AnnouncementItem {
  id: string;
  message: string;
  active: boolean;
}

export type MediaType =
  | 'PDF Notes'
  | 'Diagram'
  | 'Video Lesson'
  | 'Study Guide'
  | 'Image';

export interface MediaResourceItem {
  id: string;
  title: string;
  type: MediaType;
  track: TrackName;
  description: string;
  downloadUrl: string;
  durationOrSize: string;
  previewContent?: string;
}

export type TicketCategory =
  | 'Course Question'
  | 'Compiler Question'
  | 'Account Help'
  | 'Certificate Help'
  | 'Study Material Request'
  | 'Feedback';

export interface SupportTicket {
  id: string;
  ownerId: string;
  name: string;
  email: string;
  category: TicketCategory;
  subject: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved';
  adminReply: string;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateRecord {
  courseId: string;
  courseTitle: string;
  learnerName: string;
  issuedDate: string;
  score: number;
  certificateId: string;
}

export interface UserProgressState {
  enrolledCourses: string[];
  savedCourses: string[];
  completedLessons: string[];
  quizScores: Record<string, number>;
  certificates: CertificateRecord[];
  streakDays: number;
  lastActiveDate: string;
}

export type UploadSection =
  | 'home'
  | 'courses'
  | 'hardware'
  | 'compiler'
  | 'ai-lab'
  | 'library'
  | 'notices'
  | 'dashboard'
  | 'help-desk';

export type UploadKind = 'photo' | 'video' | 'pdf' | 'document';

export interface SectionUploadItem {
  id: string;
  section: UploadSection;
  targetId?: string;
  kind: UploadKind;
  title: string;
  description: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  downloadUrl: string;
  createdAt: string;
}

export type FeedbackCategory =
  | 'Course Quality'
  | 'Online Compiler'
  | 'AI Tutor & Lab'
  | 'Hardware Guide'
  | 'UI & Animations'
  | 'General';

export interface FeedbackItem {
  id: string;
  name: string;
  email?: string;
  rating: number;
  category: FeedbackCategory;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: Language;
  createdAt: string;
}

export interface CmsOverrides {
  announcement?: AnnouncementItem;
  notices?: NoticeItem[];
  deletedNoticeIds?: string[];
  customCourses?: Course[];
  deletedCourseIds?: string[];
  customHardware?: HardwareComponent[];
  deletedHardwareIds?: string[];
  library?: MediaResourceItem[];
  deletedLibraryIds?: string[];
  leadershipPhotos?: Record<string, string>;
}

export interface AuthorizedAdminRecord {
  email: string;
  name: string;
  role: 'owner' | 'co-owner' | 'admin';
  addedBy: string;
  createdAt: string;
  protected?: boolean;
}

export interface StudentAccountSession {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface ActiveLearner {
  name: string;
  email: string;
  provider: 'google' | 'email';
}


