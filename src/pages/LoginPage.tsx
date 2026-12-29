import { FormEvent, useState } from 'react';
import { ArrowRight, GraduationCap, KeyRound, LogOut, Mail, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';

const COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    studentTab: string;
    adminTab: string;
    studentTitle: string;
    studentDesc: string;
    studentEmailHeading: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    studentEmailBtn: string;
    studentEmailSigningIn: string;
    orDivider: string;
    studentBtn: string;
    adminTitle: string;
    adminDesc: string;
    adminNameLabel: string;
    adminNamePlaceholder: string;
    adminEmailLabel: string;
    adminEmailPlaceholder: string;
    adminIdLabel: string;
    adminIdPlaceholder: string;
    adminSetupTitle: string;
    adminSetupDesc: string;
    adminSetupBtn: string;
    adminVerifyBtn: string;
    adminChecking: string;
    adminNotice: string;
    adminCloudHint: string;
    adminGoogleOptional: string;
    alreadySignedIn: string;
    openStudentDash: string;
    openAdminPanel: string;
    lockAdmin: string;
    switchAccount: string;
  }
> = {
  en: {
    eyebrow: 'PROPORIX Account Access',
    title: 'Choose Your Login Portal',
    subtitle: 'Separate sign-in portals for learners and academy administrators.',
    studentTab: 'Student Login',
    adminTab: 'Admin Login',
    studentTitle: 'Student Login',
    studentDesc:
      'Access your free courses, save lessons, sync quiz results, track learning streaks, earn certificates, and manage support tickets.',
    studentEmailHeading: 'Sign in with Email',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your full name',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@gmail.com',
    studentEmailBtn: 'Login as Student',
    studentEmailSigningIn: 'Signing in...',
    orDivider: 'OR',
    studentBtn: 'Continue as Student with Google',
    adminTitle: 'Admin Login',
    adminDesc:
      'Enter your Name, registered Gmail address, and server-verified Admin Authorization ID to unlock the Admin Workspace.',
    adminNameLabel: 'Full Name',
    adminNamePlaceholder: 'Enter admin full name',
    adminEmailLabel: 'Registered Admin Email (Gmail)',
    adminEmailPlaceholder: 'admin@gmail.com',
    adminIdLabel: 'Authorization ID',
    adminIdPlaceholder: 'Enter Admin Authorization ID',
    adminSetupTitle: 'First-Time Admin Setup',
    adminSetupDesc:
      'No ADMIN_AUTH_ID secret is configured yet. Use an authorized owner Gmail and create your Admin Authorization ID now.',
    adminSetupBtn: 'Save & Unlock Admin Workspace',
    adminVerifyBtn: 'Verify & Unlock Admin',
    adminChecking: 'Verifying...',
    adminNotice:
      'Only registered admin Gmail addresses with a valid Authorization ID can enter. Verified server-side.',
    adminCloudHint: 'Optional: sign in with Google to sync admin changes directly to Firebase.',
    adminGoogleOptional: 'Connect Google Admin Account',
    alreadySignedIn: 'Student session:',
    openStudentDash: 'Open Student Dashboard',
    openAdminPanel: 'Open Admin Workspace',
    lockAdmin: 'Lock Admin Session',
    switchAccount: 'Sign Out',
  },
  bn: {
    eyebrow: 'PROPORIX অ্যাকাউন্ট অ্যাক্সেস',
    title: 'আপনার লগইন পোর্টাল বেছে নিন',
    subtitle: 'শিক্ষার্থী এবং একাডেমি অ্যাডমিনদের জন্য আলাদা সাইন-ইন ব্যবস্থা।',
    studentTab: 'শিক্ষার্থী লগইন',
    adminTab: 'অ্যাডমিন লগইন',
    studentTitle: 'শিক্ষার্থী লগইন (Student Login)',
    studentDesc:
      'আপনার ফ্রি কোর্স, সংরক্ষিত পাঠ, কুইজ ফলাফল, সার্টিফিকেট এবং সাপোর্ট টিকিট সিঙ্ক করতে সাইন ইন করুন।',
    studentEmailHeading: 'ইমেইল দিয়ে লগইন করুন',
    nameLabel: 'পূর্ণ নাম (Name)',
    namePlaceholder: 'আপনার পূর্ণ নাম লিখুন',
    emailLabel: 'ইমেইল ঠিকানা (Email)',
    emailPlaceholder: 'you@gmail.com',
    studentEmailBtn: 'ইমেইল দিয়ে লগইন করুন',
    studentEmailSigningIn: 'লগইন হচ্ছে...',
    orDivider: 'অথবা',
    studentBtn: 'Google দিয়ে শিক্ষার্থী হিসেবে লগইন করুন',
    adminTitle: 'অ্যাডমিন লগইন (Admin Login)',
    adminDesc:
      'অ্যাডমিন ওয়ার্কস্পেস খুলতে আপনার নাম, নিবন্ধিত Gmail এবং যাচাইকৃত Admin Authorization ID দিন।',
    adminNameLabel: 'পূর্ণ নাম (Name)',
    adminNamePlaceholder: 'অ্যাডমিনের পূর্ণ নাম লিখুন',
    adminEmailLabel: 'নিবন্ধিত অ্যাডমিন ইমেইল (Gmail)',
    adminEmailPlaceholder: 'admin@gmail.com',
    adminIdLabel: 'Authorization ID',
    adminIdPlaceholder: 'Admin Authorization ID লিখুন',
    adminSetupTitle: 'প্রথমবার অ্যাডমিন সেটআপ',
    adminSetupDesc:
      'এখনো ADMIN_AUTH_ID সিক্রেট সেট করা হয়নি। অনুমোদিত ওনার Gmail ব্যবহার করে Authorization ID তৈরি করুন।',
    adminSetupBtn: 'সংরক্ষণ করে অ্যাডমিন খুলুন',
    adminVerifyBtn: 'যাচাই করে অ্যাডমিন খুলুন',
    adminChecking: 'যাচাই হচ্ছে...',
    adminNotice:
      'শুধুমাত্র নিবন্ধিত অ্যাডমিন Gmail এবং সঠিক Authorization ID থাকলে প্রবেশ করা যাবে।',
    adminCloudHint: 'ঐচ্ছিক: Firebase-এ পরিবর্তন সিঙ্ক করতে Google অ্যাকাউন্ট যুক্ত করুন।',
    adminGoogleOptional: 'Google অ্যাডমিন অ্যাকাউন্ট যুক্ত করুন',
    alreadySignedIn: 'শিক্ষার্থী সেশন:',
    openStudentDash: 'শিক্ষার্থী ড্যাশবোর্ড খুলুন',
    openAdminPanel: 'অ্যাডমিন ওয়ার্কস্পেস খুলুন',
    lockAdmin: 'অ্যাডমিন সেশন লক করুন',
    switchAccount: 'সাইন আউট',
  },
  hi: {
    eyebrow: 'PROPORIX अकाउंट एक्सेस',
    title: 'अपना लॉगिन पोर्टल चुनें',
    subtitle: 'छात्रों और एकेडमी एडमिन के लिए अलग-अलग साइन-इन पोर्टल।',
    studentTab: 'छात्र लॉगिन',
    adminTab: 'एडमिन लॉगिन',
    studentTitle: 'छात्र लॉगिन (Student Login)',
    studentDesc:
      'अपने फ्री कोर्स, सहेजे गए पाठ, क्विज़ परिणाम, प्रमाणपत्र और सहायता टिकट सिंक करें।',
    studentEmailHeading: 'ईमेल से लॉगिन करें',
    nameLabel: 'पूरा नाम (Name)',
    namePlaceholder: 'अपना पूरा नाम दर्ज करें',
    emailLabel: 'ईमेल पता (Email)',
    emailPlaceholder: 'you@gmail.com',
    studentEmailBtn: 'ईमेल से छात्र लॉगिन करें',
    studentEmailSigningIn: 'लॉगिन हो रहा है...',
    orDivider: 'या',
    studentBtn: 'Google से छात्र के रूप में लॉगिन करें',
    adminTitle: 'एडमिन लॉगिन (Admin Login)',
    adminDesc:
      'एडमिन कार्यक्षेत्र खोलने के लिए अपना नाम, पंजीकृत Gmail और सत्यापित Admin Authorization ID दर्ज करें।',
    adminNameLabel: 'पूरा नाम (Name)',
    adminNamePlaceholder: 'एडमिन का पूरा नाम दर्ज करें',
    adminEmailLabel: 'पंजीकृत एडमिन ईमेल (Gmail)',
    adminEmailPlaceholder: 'admin@gmail.com',
    adminIdLabel: 'Authorization ID',
    adminIdPlaceholder: 'Admin Authorization ID दर्ज करें',
    adminSetupTitle: 'पहली बार एडमिन सेटअप',
    adminSetupDesc:
      'अभी ADMIN_AUTH_ID सीक्रेट सेट नहीं है। अधिकृत ओनर Gmail से अपना Authorization ID सेट करें।',
    adminSetupBtn: 'सेव करें और एडमिन खोलें',
    adminVerifyBtn: 'सत्यापित करें और एडमिन खोलें',
    adminChecking: 'सत्यापन जारी है...',
    adminNotice:
      'केवल पंजीकृत एडमिन Gmail और सही Authorization ID वाले उपयोगकर्ता ही प्रवेश कर सकते हैं।',
    adminCloudHint: 'वैकल्पिक: Firebase में बदलाव सिंक करने के लिए Google अकाउंट जोड़ें।',
    adminGoogleOptional: 'Google एडमिन अकाउंट जोड़ें',
    alreadySignedIn: 'छात्र सत्र:',
    openStudentDash: 'छात्र डैशबोर्ड खोलें',
    openAdminPanel: 'एडमिन कार्यक्षेत्र खोलें',
    lockAdmin: 'एडमिन सत्र लॉक करें',
    switchAccount: 'साइन आउट',
  },
};

export function LoginPage() {
  const {
    language,
    user,
    activeLearner,
    isAdmin,
    adminIdentity,
    firebaseAdmin,
    adminAuthMode,
    authError,
    loginRoleTab,
    setLoginRoleTab,
    signInAsRole,
    signInStudentWithEmail,
    verifyAdminAuthId,
    setupAdminAuthId,
    lockAdminSession,
    signOutUser,
    navigate,
  } = useApp();

  const c = COPY[language];

  // Student Email Login state
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentSubmitting, setStudentSubmitting] = useState(false);
  const [studentLocalError, setStudentLocalError] = useState('');

  // Admin Login state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [authIdInput, setAuthIdInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [adminLocalError, setAdminLocalError] = useState('');

  const handleStudentEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (studentSubmitting) return;
    setStudentLocalError('');
    setStudentSubmitting(true);
    const result = await signInStudentWithEmail(studentName, studentEmail);
    setStudentSubmitting(false);
    if (!result.ok) {
      setStudentLocalError(result.error || 'Could not sign in.');
    } else {
      setStudentName('');
      setStudentEmail('');
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim() || !authIdInput.trim() || submitting) return;
    setAdminLocalError('');
    setSubmitting(true);
    const result =
      adminAuthMode === 'setup_required'
        ? await setupAdminAuthId(adminName, adminEmail, authIdInput)
        : await verifyAdminAuthId(adminName, adminEmail, authIdInput);
    setSubmitting(false);
    if (!result.ok) {
      setAdminLocalError(result.error || 'Verification failed.');
    } else {
      setAuthIdInput('');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[78vh] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] mb-2">
            {c.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
            {c.title}
          </h1>
          <p className="text-[15px] text-slate-600 mt-2">{c.subtitle}</p>

          {/* Clear Role Selector Tabs */}
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 mt-6">
            <button
              type="button"
              onClick={() => setLoginRoleTab('student')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                loginRoleTab === 'student'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              {c.studentTab}
            </button>
            <button
              type="button"
              onClick={() => setLoginRoleTab('admin')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                loginRoleTab === 'admin'
                  ? 'bg-[#0B1528] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {c.adminTab}
            </button>
          </div>
        </div>

        {/* Auth Error Notice */}
        {authError && (
          <div className="max-w-3xl mx-auto p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {authError}
          </div>
        )}

        {/* Active Session Summary */}
        {activeLearner && (
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm text-slate-700">
              <span className="text-slate-500">{c.alreadySignedIn} </span>
              <strong className="text-[#0B1528]">{activeLearner.name}</strong>
              {activeLearner.email && (
                <span className="text-slate-500"> ({activeLearner.email})</span>
              )}
              <span className="ml-2 text-xs font-semibold text-[#1D4ED8]">
                · {activeLearner.provider === 'google' ? 'Google' : 'Email'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {c.switchAccount}
            </button>
          </div>
        )}

        {/* Separated Side-by-Side Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* STUDENT LOGIN PORTAL */}
          <div
            className={`bg-white rounded-2xl p-7 flex flex-col justify-between transition-all ${
              loginRoleTab === 'student'
                ? 'border-2 border-[#1D4ED8] shadow-md'
                : 'border border-slate-200 opacity-95 hover:opacity-100'
            }`}
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mb-5">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#0B1528]">{c.studentTitle}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{c.studentDesc}</p>

              {!activeLearner && (
                <form onSubmit={handleStudentEmailSubmit} className="mt-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {c.studentEmailHeading}
                  </p>
                  <div>
                    <label
                      htmlFor="student-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {c.nameLabel}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="student-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder={c.namePlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-[#0B1528] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="student-email"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {c.emailLabel}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="student-email"
                        type="email"
                        required
                        maxLength={160}
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        placeholder={c.emailPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-[#0B1528] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>
                  </div>

                  {studentLocalError && (
                    <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {studentLocalError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={studentSubmitting || !studentName.trim() || !studentEmail.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    {studentSubmitting ? c.studentEmailSigningIn : c.studentEmailBtn}
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
              {activeLearner ? (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer"
                >
                  {c.openStudentDash}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="text-[11px] font-bold text-slate-400">{c.orDivider}</span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <button
                    type="button"
                    onClick={() => void signInAsRole('student')}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-[#0B1528] text-sm font-semibold cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-[#1D4ED8]" />
                    {c.studentBtn}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* ADMIN LOGIN PORTAL */}
          <div
            className={`bg-[#0B1528] text-white rounded-2xl p-7 flex flex-col justify-between transition-all ${
              loginRoleTab === 'admin'
                ? 'border-2 border-blue-400 shadow-lg'
                : 'border border-slate-800 opacity-95 hover:opacity-100'
            }`}
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/10 text-blue-300 flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">
                {adminAuthMode === 'setup_required' && !isAdmin ? c.adminSetupTitle : c.adminTitle}
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {adminAuthMode === 'setup_required' && !isAdmin ? c.adminSetupDesc : c.adminDesc}
              </p>

              {!isAdmin ? (
                <form onSubmit={handleAdminSubmit} className="mt-5 space-y-3">
                  <div>
                    <label
                      htmlFor="admin-name"
                      className="block text-xs font-semibold text-blue-200 mb-1"
                    >
                      {c.adminNameLabel}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        placeholder={c.adminNamePlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900/90 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold text-blue-200 mb-1"
                    >
                      {c.adminEmailLabel}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-email"
                        type="email"
                        required
                        maxLength={160}
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder={c.adminEmailPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900/90 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-auth-id"
                      className="block text-xs font-semibold text-blue-200 mb-1"
                    >
                      {c.adminIdLabel}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-auth-id"
                        type="password"
                        autoComplete="off"
                        required
                        value={authIdInput}
                        onChange={(e) => setAuthIdInput(e.target.value)}
                        placeholder={c.adminIdPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900/90 border border-slate-600 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  {adminLocalError && (
                    <div className="text-xs text-red-200 bg-red-950/60 border border-red-700/60 rounded-lg px-3 py-2">
                      {adminLocalError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      submitting || !adminName.trim() || !adminEmail.trim() || !authIdInput.trim()
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-[#0B1528] hover:bg-blue-50 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                    {submitting
                      ? c.adminChecking
                      : adminAuthMode === 'setup_required'
                        ? c.adminSetupBtn
                        : c.adminVerifyBtn}
                  </button>
                </form>
              ) : (
                adminIdentity && (
                  <div className="mt-5 p-4 rounded-xl bg-white/10 border border-white/15 text-xs space-y-1">
                    <p className="text-blue-200 font-semibold">Active Admin</p>
                    <p className="text-white font-bold text-sm">{adminIdentity.name}</p>
                    <p className="text-slate-300">{adminIdentity.email}</p>
                  </div>
                )
              )}

              <p className="mt-4 text-[11px] text-blue-200/80 leading-relaxed">{c.adminNotice}</p>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5">
              {isAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-[#0B1528] hover:bg-blue-50 text-sm font-semibold cursor-pointer"
                  >
                    {c.openAdminPanel}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={lockAdminSession}
                    className="w-full py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    {c.lockAdmin}
                  </button>
                </>
              ) : !firebaseAdmin && !user ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-400">{c.adminCloudHint}</p>
                  <button
                    type="button"
                    onClick={() => void signInAsRole('admin')}
                    className="w-full py-2 rounded-lg border border-white/20 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    {c.adminGoogleOptional}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
