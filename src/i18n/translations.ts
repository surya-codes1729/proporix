import { Language } from '../types';

export interface TranslationDictionary {
  brandTagline: string;
  nav: {
    home: string;
    courses: string;
    hardware: string;
    compiler: string;
    aiLab: string;
    library: string;
    dashboard: string;
    helpDesk: string;
    admin: string;
    signIn: string;
    signOut: string;
    noticeBoard: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    ctaCourses: string;
    ctaCompiler: string;
    ctaHardware: string;
    overlayTitle: string;
    overlaySubtitle: string;
  };
  highlights: {
    freeTitle: string;
    freeSub: string;
    compilerTitle: string;
    compilerSub: string;
    langTitle: string;
    langSub: string;
    aiTitle: string;
    aiSub: string;
  };
  sections: {
    noticeBoardTitle: string;
    noticeBoardSubtitle: string;
    viewAllNotices: string;
    showcaseTitle: string;
    showcaseSubtitle: string;
    featuredTracksTitle: string;
    featuredTracksSubtitle: string;
    whyChooseTitle: string;
    whyChooseSubtitle: string;
    projectsTitle: string;
    projectsSubtitle: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    milestonesTitle: string;
    milestonesSubtitle: string;
    milestonesNote: string;
    newsletterTitle: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    newsletterButton: string;
    newsletterSuccess: string;
  };
  showcase: {
    softwareTitle: string;
    softwareBadge: string;
    softwareDesc: string;
    softwareBtn: string;
    hardwareTitle: string;
    hardwareBadge: string;
    hardwareDesc: string;
    hardwareBtn: string;
    cloudTitle: string;
    cloudBadge: string;
    cloudDesc: string;
    cloudBtn: string;
  };
  courses: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    allTracks: string;
    allLevels: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    savedOnly: string;
    freeLabel: string;
    saveCourse: string;
    savedCourse: string;
    viewCourse: string;
    startLearning: string;
    continueLearning: string;
    emptyState: string;
    outcomes: string;
    curriculum: string;
    practiceExercise: string;
    knowledgeCheck: string;
    practicalProject: string;
    markComplete: string;
    completed: string;
    certificateTitle: string;
    downloadCertificate: string;
  };
  hardware: {
    pageTitle: string;
    pageSubtitle: string;
    allCategories: string;
    whatItDoes: string;
    howItWorks: string;
    applications: string;
    manufacturing: string;
    specs: string;
    learningNotes: string;
    relatedCourses: string;
    askTutor: string;
  };
  compiler: {
    pageTitle: string;
    pageSubtitle: string;
    runCode: string;
    reset: string;
    copyCode: string;
    copied: string;
    askTutor: string;
    programInput: string;
    consoleOutput: string;
    livePreview: string;
    shortcutHint: string;
  };
  library: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    allTypes: string;
    preview: string;
    download: string;
  };
  dashboard: {
    pageTitle: string;
    pageSubtitle: string;
    demoBanner: string;
    enrolled: string;
    saved: string;
    completedLessons: string;
    streak: string;
    certificates: string;
    quizResults: string;
    continueLearning: string;
    openAdmin: string;
  };
  helpDesk: {
    pageTitle: string;
    pageSubtitle: string;
    faqTitle: string;
    contactTitle: string;
    ticketFormTitle: string;
    submitTicket: string;
    yourTickets: string;
  };
  tutor: {
    fabLabel: string;
    title: string;
    subtitle: string;
    newChat: string;
    placeholder: string;
    send: string;
    demoNotice: string;
  };
  footer: {
    description: string;
    tracksHeading: string;
    platformHeading: string;
    accessHeading: string;
    privacy: string;
    terms: string;
    comingSoon: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brandTagline: 'Learn. Build. Grow.',
    nav: {
      home: 'Home',
      courses: 'Courses',
      hardware: 'Hardware',
      compiler: 'Compiler',
      aiLab: 'AI Lab',
      library: 'Library',
      dashboard: 'Dashboard',
      helpDesk: 'Help Desk',
      admin: 'Admin',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      noticeBoard: 'Notice Board',
    },
    hero: {
      eyebrow: 'PROPORIX Digital Academy · Free Learning Access',
      headline: 'Build Skills. Create the Future.',
      description:
        'Learn programming, artificial intelligence, hardware engineering, and robotics through free interactive courses, practical coding labs, and AI-powered learning support. Learn from anywhere in the world.',
      ctaCourses: 'Explore Free Courses',
      ctaCompiler: 'Open Online Compiler',
      ctaHardware: 'Hardware Guide',
      overlayTitle: 'PROPORIX Digital Academy',
      overlaySubtitle: 'Software · AI · Hardware · Robotics · Cloud',
    },
    highlights: {
      freeTitle: '100% Free',
      freeSub: 'Courses and practice labs',
      compilerTitle: '8 Practice Modes',
      compilerSub: 'Python, C++, C, JS, TS, Java, SQL, HTML/CSS',
      langTitle: '3 Languages',
      langSub: 'English, বাংলা, हिन्दी',
      aiTitle: 'AI Learning Help',
      aiSub: 'Ask PROPORIX Tutor',
    },
    sections: {
      noticeBoardTitle: 'Official Notice Board',
      noticeBoardSubtitle: 'Latest curriculum releases, platform updates, and academy announcements.',
      viewAllNotices: 'View All Notices',
      showcaseTitle: 'Explore Core Technology Labs',
      showcaseSubtitle: 'Three structured pathways built for hands-on learning from fundamentals to applied projects.',
      featuredTracksTitle: 'Featured Learning Tracks',
      featuredTracksSubtitle: 'Choose a discipline and follow structured chapters, exercises, and real-world projects.',
      whyChooseTitle: 'Why Choose PROPORIX',
      whyChooseSubtitle: 'Designed to make serious engineering and technology education accessible everywhere.',
      projectsTitle: 'Practical Projects You Will Build',
      projectsSubtitle: 'Move beyond passive videos by completing concrete software, AI, and hardware builds.',
      roadmapTitle: 'Your Learning Roadmap',
      roadmapSubtitle: 'A four-stage progression from core concepts to verifiable project completion.',
      milestonesTitle: 'Example Learning Milestones',
      milestonesSubtitle: 'Illustrative learner journeys demonstrating how courses and projects fit together.',
      milestonesNote: 'Sample example journeys — shown for illustration until published learner stories are added.',
      newsletterTitle: 'Stay Updated with PROPORIX',
      newsletterSubtitle: 'Receive occasional updates on new free courses, hardware guides, and practice labs.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterButton: 'Subscribe',
      newsletterSuccess: 'You are subscribed to PROPORIX updates. Thank you for joining.',
    },
    showcase: {
      softwareTitle: 'Software & Applied AI Lab',
      softwareBadge: 'Software & AI',
      softwareDesc: 'Master programming fundamentals, modern web development, Python workflows, and applied artificial intelligence.',
      softwareBtn: 'Start Coding Track',
      hardwareTitle: 'Hardware & Robotics Workshop',
      hardwareBadge: 'Hardware & Robotics',
      hardwareDesc: 'Understand microcontrollers, sensors, electronic circuits, actuators, and practical robotic control systems.',
      hardwareBtn: 'Open Hardware Guide',
      cloudTitle: 'Cloud & Emerging Technology',
      cloudBadge: 'Cloud & Data',
      cloudDesc: 'Build fluency in cloud architecture, connected IoT devices, SQL databases, and structured data analysis.',
      cloudBtn: 'Explore Courses',
    },
    courses: {
      pageTitle: 'Course Catalog',
      pageSubtitle: 'Free structured courses across programming, AI, electronics, robotics, and cloud computing.',
      searchPlaceholder: 'Search courses by title, topic, or track...',
      allTracks: 'All Tracks',
      allLevels: 'All Levels',
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      savedOnly: 'Saved Courses',
      freeLabel: 'Free',
      saveCourse: 'Save Course',
      savedCourse: 'Saved',
      viewCourse: 'View Course',
      startLearning: 'Start Learning',
      continueLearning: 'Continue Learning',
      emptyState: 'No courses match your current search or filter selection.',
      outcomes: 'What You Will Learn',
      curriculum: 'Course Chapters & Lessons',
      practiceExercise: 'Practice Exercise',
      knowledgeCheck: 'Knowledge Check Quiz',
      practicalProject: 'Practical Project',
      markComplete: 'Mark Lesson Complete',
      completed: 'Completed',
      certificateTitle: 'Course Completion Certificate',
      downloadCertificate: 'Print / Save Certificate',
    },
    hardware: {
      pageTitle: 'Hardware Encyclopedia',
      pageSubtitle: 'Clear, accurate engineering guides to essential microcontrollers, sensors, processors, and robotics components.',
      allCategories: 'All Components',
      whatItDoes: 'What It Does',
      howItWorks: 'How It Works',
      applications: 'Common Applications',
      manufacturing: 'How It Is Manufactured',
      specs: 'Key Specifications',
      learningNotes: 'Beginner Learning Notes',
      relatedCourses: 'Related Courses',
      askTutor: 'Ask PROPORIX Tutor',
    },
    compiler: {
      pageTitle: 'Online Code Compiler',
      pageSubtitle: 'Write, test, and practice across 8 languages directly from your browser or connected execution engine.',
      runCode: 'Run Code',
      reset: 'Reset',
      copyCode: 'Copy Code',
      copied: 'Copied',
      askTutor: 'Ask AI Tutor',
      programInput: 'Program Input (stdin)',
      consoleOutput: 'Console Output',
      livePreview: 'Live Preview',
      shortcutHint: 'Press Ctrl+Enter to run',
    },
    library: {
      pageTitle: 'Study Materials & Media Library',
      pageSubtitle: 'Reference PDF notes, technical diagrams, study guides, and video lesson outlines organized by track.',
      searchPlaceholder: 'Search study materials...',
      allTypes: 'All Formats',
      preview: 'Preview',
      download: 'Download',
    },
    dashboard: {
      pageTitle: 'Student Dashboard',
      pageSubtitle: 'Track your enrolled courses, completed lessons, quiz results, study streak, and certificates.',
      demoBanner: 'Local Demo Mode — your progress is saved in this browser. Sign in with Google to sync across devices.',
      enrolled: 'Enrolled Courses',
      saved: 'Saved Courses',
      completedLessons: 'Completed Lessons',
      streak: 'Learning Streak',
      certificates: 'Earned Certificates',
      quizResults: 'Quiz Results',
      continueLearning: 'Continue Learning',
      openAdmin: 'Admin Workspace',
    },
    helpDesk: {
      pageTitle: 'Help Desk',
      pageSubtitle: 'Find answers to common questions, reach the PROPORIX team, or submit a support ticket.',
      faqTitle: 'Frequently Asked Questions',
      contactTitle: 'Contact PROPORIX',
      ticketFormTitle: 'Submit a Support Ticket',
      submitTicket: 'Submit Ticket',
      yourTickets: 'Your Support Tickets',
    },
    tutor: {
      fabLabel: 'Ask PROPORIX AI',
      title: 'PROPORIX AI Tutor',
      subtitle: 'Multilingual study companion · EN / বাংলা / हिन्दी',
      newChat: 'New Chat',
      placeholder: 'Ask about code, AI, circuits, or courses...',
      send: 'Send',
      demoNotice: 'Demo guide mode is active because GEMINI_API_KEY is not configured on the server.',
    },
    footer: {
      description: 'Global digital skills and technology academy offering free structured courses, coding labs, and multilingual learning guidance.',
      tracksHeading: 'Learning Tracks',
      platformHeading: 'Platform',
      accessHeading: 'Access & Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      comingSoon: 'Coming Soon',
    },
  },
  bn: {
    brandTagline: 'শিখুন। তৈরি করুন। এগিয়ে যান।',
    nav: {
      home: 'হোম',
      courses: 'কোর্সসমূহ',
      hardware: 'হার্ডওয়্যার',
      compiler: 'কম্পাইলার',
      aiLab: 'AI ল্যাব',
      library: 'লাইব্রেরি',
      dashboard: 'ড্যাশবোর্ড',
      helpDesk: 'হেল্প ডেস্ক',
      admin: 'অ্যাডমিন',
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট',
      noticeBoard: 'নোটিশ বোর্ড',
    },
    hero: {
      eyebrow: 'PROPORIX ডিজিটাল একাডেমি · বিনামূল্যে শেখার সুযোগ',
      headline: 'দক্ষতা গড়ুন। ভবিষ্যৎ তৈরি করুন।',
      description:
        'বিনামূল্যে ইন্টারঅ্যাক্টিভ কোর্স, প্র্যাকটিক্যাল কোডিং ল্যাব এবং AI টিউটরের সহায়তায় প্রোগ্রামিং, কৃত্রিম বুদ্ধিমত্তা, হার্ডওয়্যার ইঞ্জিনিয়ারিং এবং রোবোটিক্স শিখুন।',
      ctaCourses: 'ফ্রি কোর্স দেখুন',
      ctaCompiler: 'অনলাইন কম্পাইলার খুলুন',
      ctaHardware: 'হার্ডওয়্যার গাইড',
      overlayTitle: 'PROPORIX ডিজিটাল একাডেমি',
      overlaySubtitle: 'সফটওয়্যার · AI · হার্ডওয়্যার · রোবোটিক্স · ক্লাউড',
    },
    highlights: {
      freeTitle: '১০০% বিনামূল্যে',
      freeSub: 'কোর্স এবং প্র্যাকটিস ল্যাব',
      compilerTitle: '৮টি প্র্যাকটিস মোড',
      compilerSub: 'Python, C++, C, JS, TS, Java, SQL, HTML/CSS',
      langTitle: '৩টি ভাষা',
      langSub: 'English, বাংলা, हिन्दी',
      aiTitle: 'AI লার্নিং সহায়তা',
      aiSub: 'PROPORIX টিউটরকে জিজ্ঞাসা করুন',
    },
    sections: {
      noticeBoardTitle: 'অফিসিয়াল নোটিশ বোর্ড',
      noticeBoardSubtitle: 'নতুন কোর্স প্রকাশ, প্ল্যাটফর্ম আপডেট এবং একাডেমির ঘোষণা।',
      viewAllNotices: 'সব নোটিশ দেখুন',
      showcaseTitle: 'মূল প্রযুক্তি ল্যাবসমূহ',
      showcaseSubtitle: 'ভিত্তি থেকে বাস্তব প্রজেক্ট পর্যন্ত হাতে-কলমে শেখার তিনটি পথ।',
      featuredTracksTitle: 'জনপ্রিয় লার্নিং ট্র্যাকসমূহ',
      featuredTracksSubtitle: 'আপনার পছন্দের বিষয় বেছে নিয়ে অধ্যায়ভিত্তিক শিখুন।',
      whyChooseTitle: 'কেন PROPORIX বেছে নেবেন',
      whyChooseSubtitle: 'বিশ্বজুড়ে সবার জন্য মানসম্মত প্রযুক্তি শিক্ষা সহজলভ্য করতে তৈরি।',
      projectsTitle: 'যে বাস্তব প্রজেক্টগুলো আপনি তৈরি করবেন',
      projectsSubtitle: 'শুধু ভিডিও নয়, বাস্তব সফটওয়্যার, AI এবং হার্ডওয়্যার প্রজেক্ট সম্পন্ন করুন।',
      roadmapTitle: 'আপনার শেখার রোডম্যাপ',
      roadmapSubtitle: 'মৌলিক ধারণা থেকে প্রজেক্ট সমাপ্তি পর্যন্ত চারটি ধাপ।',
      milestonesTitle: 'উদাহরণ লার্নিং মাইলস্টোন',
      milestonesSubtitle: 'কোর্স এবং প্রজেক্ট কীভাবে একসাথে কাজ করে তার নমুনা।',
      milestonesNote: 'এগুলো নমুনা উদাহরণ — প্রকৃত শিক্ষার্থীদের গল্প যুক্ত না হওয়া পর্যন্ত প্রদর্শিত।',
      newsletterTitle: 'PROPORIX-এর সাথে আপডেট থাকুন',
      newsletterSubtitle: 'নতুন ফ্রি কোর্স, হার্ডওয়্যার গাইড এবং প্র্যাকটিস ল্যাবের আপডেট পান।',
      newsletterPlaceholder: 'আপনার ইমেইল ঠিকানা লিখুন',
      newsletterButton: 'সাবস্ক্রাইব',
      newsletterSuccess: 'আপনি সফলভাবে সাবস্ক্রাইব করেছেন। ধন্যবাদ!',
    },
    showcase: {
      softwareTitle: 'সফটওয়্যার ও অ্যাপ্লাইড AI ল্যাব',
      softwareBadge: 'সফটওয়্যার ও AI',
      softwareDesc: 'প্রোগ্রামিং, আধুনিক ওয়েব ডেভেলপমেন্ট, পাইথন এবং কৃত্রিম বুদ্ধিমত্তা শিখুন।',
      softwareBtn: 'কোডিং ট্র্যাক শুরু করুন',
      hardwareTitle: 'হার্ডওয়্যার ও রোবোটিক্স ওয়ার্কশপ',
      hardwareBadge: 'হার্ডওয়্যার ও রোবোটিক্স',
      hardwareDesc: 'মাইক্রোকন্ট্রোলার, সেন্সর, ইলেকট্রনিক্স এবং রোবোটিক্স কন্ট্রোল বুঝুন।',
      hardwareBtn: 'হার্ডওয়্যার গাইড খুলুন',
      cloudTitle: 'ক্লাউড ও উদীয়মান প্রযুক্তি',
      cloudBadge: 'ক্লাউড ও ডেটা',
      cloudDesc: 'ক্লাউড আর্কিটেকচার, IoT, SQL ডেটাবেস এবং ডেটা অ্যানালিটিক্স শিখুন।',
      cloudBtn: 'কোর্স দেখুন',
    },
    courses: {
      pageTitle: 'কোর্স ক্যাটালগ',
      pageSubtitle: 'প্রোগ্রামিং, AI, ইলেকট্রনিক্স, রোবোটিক্স এবং ক্লাউড বিষয়ে ফ্রি কোর্স।',
      searchPlaceholder: 'কোর্স বা বিষয় অনুসন্ধান করুন...',
      allTracks: 'সব ট্র্যাক',
      allLevels: 'সব লেভেল',
      beginner: 'শুরু',
      intermediate: 'মধ্যম',
      advanced: 'উন্নত',
      savedOnly: 'সংরক্ষিত কোর্স',
      freeLabel: 'ফ্রি',
      saveCourse: 'সংরক্ষণ করুন',
      savedCourse: 'সংরক্ষিত',
      viewCourse: 'কোর্স দেখুন',
      startLearning: 'শেখা শুরু করুন',
      continueLearning: 'চালিয়ে যান',
      emptyState: 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো কোর্স পাওয়া যায়নি।',
      outcomes: 'আপনি যা শিখবেন',
      curriculum: 'কোর্সের অধ্যায় ও পাঠ',
      practiceExercise: 'অনুশীলনী',
      knowledgeCheck: 'কুইজ',
      practicalProject: 'বাস্তব প্রজেক্ট',
      markComplete: 'পাঠ সম্পন্ন চিহ্নিত করুন',
      completed: 'সম্পন্ন',
      certificateTitle: 'কোর্স সমাপ্তি সনদপত্র',
      downloadCertificate: 'প্রিন্ট / সেভ করুন',
    },
    hardware: {
      pageTitle: 'হার্ডওয়্যার এনসাইক্লোপিডিয়া',
      pageSubtitle: 'মাইক্রোকন্ট্রোলার, সেন্সর, প্রসেসর এবং রোবোটিক্স যন্ত্রাংশের সহজ গাইড।',
      allCategories: 'সব যন্ত্রাংশ',
      whatItDoes: 'এটি কী করে',
      howItWorks: 'কীভাবে কাজ করে',
      applications: 'সাধারণ ব্যবহার',
      manufacturing: 'কীভাবে তৈরি হয়',
      specs: 'মূল স্পেসিফিকেশন',
      learningNotes: 'নতুনদের জন্য নোট',
      relatedCourses: 'সম্পর্কিত কোর্স',
      askTutor: 'PROPORIX টিউটরকে জিজ্ঞাসা করুন',
    },
    compiler: {
      pageTitle: 'অনলাইন কোড কম্পাইলার',
      pageSubtitle: '৮টি প্রোগ্রামিং ভাষায় সরাসরি কোড লিখে পরীক্ষা করুন।',
      runCode: 'কোড চালান',
      reset: 'রিসেট',
      copyCode: 'কপি করুন',
      copied: 'কপি হয়েছে',
      askTutor: 'AI টিউটরকে জিজ্ঞাসা করুন',
      programInput: 'প্রোগ্রাম ইনপুট (stdin)',
      consoleOutput: 'কনসোল আউটপুট',
      livePreview: 'লাইভ প্রিভিউ',
      shortcutHint: 'চালাতে Ctrl+Enter চাপুন',
    },
    library: {
      pageTitle: 'স্টাডি ম্যাটেরিয়াল ও মিডিয়া লাইব্রেরি',
      pageSubtitle: 'PDF নোট, ডায়াগ্রাম, স্টাডি গাইড এবং ভিডিও পাঠ।',
      searchPlaceholder: 'স্টাডি ম্যাটেরিয়াল খুঁজুন...',
      allTypes: 'সব ধরন',
      preview: 'প্রিভিউ',
      download: 'ডাউনলোড',
    },
    dashboard: {
      pageTitle: 'শিক্ষার্থী ড্যাশবোর্ড',
      pageSubtitle: 'আপনার কোর্স, সম্পন্ন পাঠ, কুইজ ফলাফল ও সার্টিফিকেট দেখুন।',
      demoBanner: 'লোকাল ডেমো মোড — আপনার অগ্রগতি এই ব্রাউজারে সংরক্ষিত। সিঙ্ক করতে Google দিয়ে সাইন ইন করুন।',
      enrolled: 'ভর্তি কোর্স',
      saved: 'সংরক্ষিত কোর্স',
      completedLessons: 'সম্পন্ন পাঠ',
      streak: 'ধারাবাহিকতা',
      certificates: 'সার্টিফিকেট',
      quizResults: 'কুইজ ফলাফল',
      continueLearning: 'শেখা চালিয়ে যান',
      openAdmin: 'অ্যাডমিন ওয়ার্কস্পেস',
    },
    helpDesk: {
      pageTitle: 'হেল্প ডেস্ক',
      pageSubtitle: 'সাধারণ প্রশ্নের উত্তর খুঁজুন অথবা সাপোর্ট টিকিট জমা দিন।',
      faqTitle: 'সাধারণ জিজ্ঞাসা',
      contactTitle: 'যোগাযোগ করুন',
      ticketFormTitle: 'সাপোর্ট টিকিট জমা দিন',
      submitTicket: 'টিকিট পাঠান',
      yourTickets: 'আপনার সাপোর্ট টিকিটসমূহ',
    },
    tutor: {
      fabLabel: 'PROPORIX AI জিজ্ঞাসা',
      title: 'PROPORIX AI টিউটর',
      subtitle: 'বহুভাষিক সহায়ক · EN / বাংলা / हिन्दी',
      newChat: 'নতুন চ্যাট',
      placeholder: 'কোড, AI, সার্কিট বা কোর্স সম্পর্কে জিজ্ঞাসা করুন...',
      send: 'পাঠান',
      demoNotice: 'সার্ভারে GEMINI_API_KEY সেট না থাকায় ডেমো গাইড মোড চালু আছে।',
    },
    footer: {
      description: 'বিনামূল্যে কোর্স, কোডিং ল্যাব এবং বহুভাষিক AI সহায়তাসহ গ্লোবাল ডিজিটাল টেক একাডেমি।',
      tracksHeading: 'লার্নিং ট্র্যাক',
      platformHeading: 'প্ল্যাটফর্ম',
      accessHeading: 'অ্যাক্সেস ও নীতিমালা',
      privacy: 'গোপনীয়তা নীতি',
      terms: 'ব্যবহারের শর্তাবলি',
      comingSoon: 'শীঘ্রই আসছে',
    },
  },
  hi: {
    brandTagline: 'सीखें। बनाएं। आगे बढ़ें।',
    nav: {
      home: 'होम',
      courses: 'कोर्स',
      hardware: 'हार्डवेयर',
      compiler: 'कंपाइलर',
      aiLab: 'AI लैब',
      library: 'लाइब्रेरी',
      dashboard: 'डैशबोर्ड',
      helpDesk: 'हेल्प डेस्क',
      admin: 'एडमिन',
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      noticeBoard: 'नोटिस बोर्ड',
    },
    hero: {
      eyebrow: 'PROPORIX डिजिटल एकेडमी · निःशुल्क शिक्षा',
      headline: 'कौशल बनाएं। भविष्य गढ़ें।',
      description:
        'निःशुल्क इंटरैक्टिव कोर्स, व्यावहारिक कोडिंग लैब और AI ट्यूटर की मदद से प्रोग्रामिंग, आर्टिफिशियल इंटेलिजेंस, हार्डवेयर इंजीनियरिंग और रोबोटिक्स सीखें।',
      ctaCourses: 'फ्री कोर्स देखें',
      ctaCompiler: 'ऑनलाइन कंपाइलर खोलें',
      ctaHardware: 'हार्डवेयर गाइड',
      overlayTitle: 'PROPORIX डिजिटल एकेडमी',
      overlaySubtitle: 'सॉफ्टवेयर · AI · हार्डवेयर · रोबोटिक्स · क्लाउड',
    },
    highlights: {
      freeTitle: '100% निःशुल्क',
      freeSub: 'कोर्स और प्रैक्टिस लैब',
      compilerTitle: '8 प्रैक्टिस मोड',
      compilerSub: 'Python, C++, C, JS, TS, Java, SQL, HTML/CSS',
      langTitle: '3 भाषाएं',
      langSub: 'English, বাংলা, हिन्दी',
      aiTitle: 'AI लर्निंग सहायता',
      aiSub: 'PROPORIX ट्यूटर से पूछें',
    },
    sections: {
      noticeBoardTitle: 'आधिकारिक नोटिस बोर्ड',
      noticeBoardSubtitle: 'नए कोर्स, प्लेटफॉर्म अपडेट और एकेडमी की घोषणाएं।',
      viewAllNotices: 'सभी नोटिस देखें',
      showcaseTitle: 'प्रमुख टेक्नोलॉजी लैब्स',
      showcaseSubtitle: 'बुनियादी समझ से वास्तविक प्रोजेक्ट तक सीखने के तीन व्यावहारिक मार्ग।',
      featuredTracksTitle: 'प्रमुख लर्निंग ट्रैक',
      featuredTracksSubtitle: 'अपना विषय चुनें और अध्याय-दर-अध्याय आगे बढ़ें।',
      whyChooseTitle: 'PROPORIX क्यों चुनें',
      whyChooseSubtitle: 'दुनिया भर के शिक्षार्थियों के लिए उच्च-गुणवत्ता तकनीकी शिक्षा।',
      projectsTitle: 'व्यावहारिक प्रोजेक्ट जो आप बनाएंगे',
      projectsSubtitle: 'वास्तविक सॉफ्टवेयर, AI और हार्डवेयर प्रोजेक्ट पूरा करके अभ्यास करें।',
      roadmapTitle: 'आपका लर्निंग रोडमैप',
      roadmapSubtitle: 'मूल सिद्धांतों से प्रोजेक्ट पूर्णता तक चार स्पष्ट चरण।',
      milestonesTitle: 'उदाहरण लर्निंग माइलस्टोन',
      milestonesSubtitle: 'कोर्स और प्रोजेक्ट कैसे जुड़ते हैं, इसके उदाहरण।',
      milestonesNote: 'ये नमूना उदाहरण हैं — वास्तविक छात्र कहानियां जुड़ने तक प्रदर्शित।',
      newsletterTitle: 'PROPORIX के साथ अपडेट रहें',
      newsletterSubtitle: 'नए फ्री कोर्स, हार्डवेयर गाइड और लैब्स की जानकारी प्राप्त करें।',
      newsletterPlaceholder: 'अपना ईमेल पता दर्ज करें',
      newsletterButton: 'सब्सक्राइब',
      newsletterSuccess: 'आप सफलतापूर्वक सब्सक्राइब हो गए हैं। धन्यवाद!',
    },
    showcase: {
      softwareTitle: 'सॉफ्टवेयर और अप्लाइड AI लैब',
      softwareBadge: 'सॉफ्टवेयर और AI',
      softwareDesc: 'प्रोग्रामिंग, वेब डेवलपमेंट, पायथन और आर्टिफिशियल इंटेलिजेंस सीखें।',
      softwareBtn: 'कोडिंग ट्रैक शुरू करें',
      hardwareTitle: 'हार्डवेयर और रोबोटिक्स वर्कशॉप',
      hardwareBadge: 'हार्डवेयर और रोबोटिक्स',
      hardwareDesc: 'माइक्रोकंट्रोलर, सेंसर, इलेक्ट्रॉनिक्स और रोबोटिक्स नियंत्रण समझें।',
      hardwareBtn: 'हार्डवेयर गाइड खोलें',
      cloudTitle: 'क्लाउड और उभरती तकनीक',
      cloudBadge: 'क्लाउड और डेटा',
      cloudDesc: 'क्लाउड आर्किटेक्चर, IoT, SQL डेटाबेस और डेटा एनालिटिक्स सीखें।',
      cloudBtn: 'कोर्स देखें',
    },
    courses: {
      pageTitle: 'कोर्स कैटलॉग',
      pageSubtitle: 'प्रोग्रामिंग, AI, इलेक्ट्रॉनिक्स, रोबोटिक्स और क्लाउड के निःशुल्क कोर्स।',
      searchPlaceholder: 'कोर्स या विषय खोजें...',
      allTracks: 'सभी ट्रैक',
      allLevels: 'सभी स्तर',
      beginner: 'शुरुआती',
      intermediate: 'मध्यम',
      advanced: 'उन्नत',
      savedOnly: 'सहेजे गए कोर्स',
      freeLabel: 'निःशुल्क',
      saveCourse: 'सहेजें',
      savedCourse: 'सहेजा गया',
      viewCourse: 'कोर्स देखें',
      startLearning: 'सीखना शुरू करें',
      continueLearning: 'जारी रखें',
      emptyState: 'आपकी खोज से मेल खाने वाला कोई कोर्स नहीं मिला।',
      outcomes: 'आप क्या सीखेंगे',
      curriculum: 'कोर्स अध्याय और पाठ',
      practiceExercise: 'अभ्यास कार्य',
      knowledgeCheck: 'ज्ञान जांच क्विज़',
      practicalProject: 'व्यावहारिक प्रोजेक्ट',
      markComplete: 'पाठ पूर्ण करें',
      completed: 'पूर्ण',
      certificateTitle: 'कोर्स पूर्णता प्रमाणपत्र',
      downloadCertificate: 'प्रिंट / सेव करें',
    },
    hardware: {
      pageTitle: 'हार्डवेयर विश्वकोश',
      pageSubtitle: 'माइक्रोकंट्रोलर, सेंसर, प्रोसेसर और रोबोटिक्स घटकों की स्पष्ट जानकारी।',
      allCategories: 'सभी घटक',
      whatItDoes: 'यह क्या करता है',
      howItWorks: 'यह कैसे काम करता है',
      applications: 'सामान्य उपयोग',
      manufacturing: 'यह कैसे बनता है',
      specs: 'मुख्य विशिष्टताएं',
      learningNotes: 'शुरुआती नोट्स',
      relatedCourses: 'संबंधित कोर्स',
      askTutor: 'PROPORIX ट्यूटर से पूछें',
    },
    compiler: {
      pageTitle: 'ऑनलाइन कोड कंपाइलर',
      pageSubtitle: '8 प्रोग्रामिंग भाषाओं में सीधे कोड लिखें और परीक्षण करें।',
      runCode: 'कोड चलाएं',
      reset: 'रीसेट',
      copyCode: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      askTutor: 'AI ट्यूटर से पूछें',
      programInput: 'प्रोग्राम इनपुट (stdin)',
      consoleOutput: 'कंसोल आउटपुट',
      livePreview: 'लाइव प्रीव्यू',
      shortcutHint: 'चलाने के लिए Ctrl+Enter दबाएं',
    },
    library: {
      pageTitle: 'अध्ययन सामग्री और मीडिया लाइब्रेरी',
      pageSubtitle: 'PDF नोट्स, डायग्राम, स्टडी गाइड और वीडियो पाठ।',
      searchPlaceholder: 'अध्ययन सामग्री खोजें...',
      allTypes: 'सभी प्रारूप',
      preview: 'प्रीव्यू',
      download: 'डाउनलोड',
    },
    dashboard: {
      pageTitle: 'छात्र डैशबोर्ड',
      pageSubtitle: 'अपने कोर्स, पूर्ण पाठ, क्विज़ परिणाम और प्रमाणपत्र देखें।',
      demoBanner: 'लोकल डेमो मोड — आपकी प्रगति इस ब्राउज़र में सहेजी जाती है। सिंक करने के लिए Google से साइन इन करें।',
      enrolled: 'नामांकित कोर्स',
      saved: 'सहेजे गए कोर्स',
      completedLessons: 'पूर्ण पाठ',
      streak: 'सीखने की श्रृंखला',
      certificates: 'प्रमाणपत्र',
      quizResults: 'क्विज़ परिणाम',
      continueLearning: 'सीखना जारी रखें',
      openAdmin: 'एडमिन कार्यक्षेत्र',
    },
    helpDesk: {
      pageTitle: 'हेल्प डेस्क',
      pageSubtitle: 'सामान्य प्रश्नों के उत्तर पाएं या सहायता टिकट जमा करें।',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      contactTitle: 'संपर्क जानकारी',
      ticketFormTitle: 'सहायता टिकट जमा करें',
      submitTicket: 'टिकट भेजें',
      yourTickets: 'आपके सहायता टिकट',
    },
    tutor: {
      fabLabel: 'PROPORIX AI से पूछें',
      title: 'PROPORIX AI ट्यूटर',
      subtitle: 'बहुभाषी अध्ययन साथी · EN / বাংলা / हिन्दी',
      newChat: 'नई चैट',
      placeholder: 'कोड, AI, सर्किट या कोर्स के बारे में पूछें...',
      send: 'भेजें',
      demoNotice: 'सर्वर पर GEMINI_API_KEY सेट न होने के कारण डेमो गाइड मोड सक्रिय है।',
    },
    footer: {
      description: 'निःशुल्क कोर्स, कोडिंग लैब और बहुभाषी AI सहायता के साथ वैश्विक डिजिटल अकादमी।',
      tracksHeading: 'लर्निंग ट्रैक',
      platformHeading: 'प्लेटफॉर्म',
      accessHeading: 'पहुंच और नीतियां',
      privacy: 'गोपनीयता नीति',
      terms: 'उपयोग की शर्तें',
      comingSoon: 'जल्द आ रहा है',
    },
  },
};
