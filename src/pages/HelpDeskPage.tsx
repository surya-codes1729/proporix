import { FormEvent, useState } from 'react';
import { ChevronDown, Mail, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACADEMY_OWNERS, HELP_DESK_FAQS } from '../data/platformData';
import { Language, TicketCategory } from '../types';
import { SectionMediaGallery } from '../components/SectionMediaGallery';
import { FeedbackSection } from '../components/FeedbackSection';

const TICKET_CATEGORIES: TicketCategory[] = [
  'Course Question',
  'Compiler Question',
  'Account Help',
  'Certificate Help',
  'Study Material Request',
  'Feedback',
];

const HELP_COPY: Record<
  Language,
  {
    contactDesc: string;
    askTutor: string;
    name: string;
    email: string;
    category: string;
    subject: string;
    subjectPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    submitting: string;
    replyLabel: string;
    submittedUser: string;
    submittedGuest: string;
    mediaHeading: string;
    mediaSubtitle: string;
    feedbackHeading: string;
    feedbackSubtitle: string;
    faqs: { question: string; answer: string }[];
  }
> = {
  en: {
    contactDesc:
      'Need quick concept help? Ask the PROPORIX AI Tutor anytime, or contact our academy team directly.',
    askTutor: 'Ask PROPORIX AI Tutor',
    name: 'Name',
    email: 'Email',
    category: 'Category',
    subject: 'Subject',
    subjectPlaceholder: 'Brief summary of your request',
    message: 'Message',
    messagePlaceholder: 'Describe your question or issue clearly...',
    submitting: 'Submitting...',
    replyLabel: 'Reply:',
    submittedUser: 'Support ticket submitted and saved to your account & PROPORIX support queue.',
    submittedGuest: 'Support ticket submitted to the PROPORIX support queue! You can check replies right here.',
    mediaHeading: 'Support Guides & Tutorials',
    mediaSubtitle: 'User manuals, FAQ PDFs, troubleshooting photos, and help videos.',
    feedbackHeading: 'Platform Feedback',
    feedbackSubtitle: 'Rate your experience or suggest improvements for PROPORIX.',
    faqs: HELP_DESK_FAQS,
  },
  bn: {
    contactDesc:
      'কোনো বিষয়ে দ্রুত সাহায্য লাগলে যেকোনো সময় PROPORIX AI টিউটরকে জিজ্ঞাসা করুন, অথবা আমাদের টিমের সাথে সরাসরি যোগাযোগ করুন।',
    askTutor: 'PROPORIX AI টিউটরকে জিজ্ঞাসা করুন',
    name: 'নাম',
    email: 'ইমেইল',
    category: 'বিভাগ',
    subject: 'বিষয়',
    subjectPlaceholder: 'আপনার অনুরোধের সংক্ষিপ্ত শিরোনাম',
    message: 'বার্তা',
    messagePlaceholder: 'আপনার প্রশ্ন বা সমস্যা পরিষ্কারভাবে লিখুন...',
    submitting: 'জমা হচ্ছে...',
    replyLabel: 'উত্তর:',
    submittedUser: 'সাপোর্ট টিকিট জমা হয়েছে এবং আপনার অ্যাকাউন্ট ও PROPORIX সাপোর্ট কিউতে সেভ হয়েছে।',
    submittedGuest: 'সাপোর্ট টিকিট জমা হয়েছে! অ্যাডমিনের উত্তর এখানেই দেখতে পারবেন।',
    mediaHeading: 'সাপোর্ট গাইড ও টিউটোরিয়াল',
    mediaSubtitle: 'ইউজার ম্যানুয়াল, FAQ PDF, সমাধানের ছবি ও সাহায্যকারী ভিডিও।',
    feedbackHeading: 'প্ল্যাটফর্ম ফিডব্যাক',
    feedbackSubtitle: 'PROPORIX সম্পর্কে আপনার অভিজ্ঞতা জানান বা নতুন পরামর্শ দিন।',
    faqs: [
      {
        question: 'PROPORIX-এর কোর্সগুলো কি সত্যিই ফ্রি?',
        answer: 'হ্যাঁ। সকল ট্র্যাকের কোর্স, হার্ডওয়্যার গাইড, অনলাইন কম্পাইলার এবং স্টাডি ম্যাটেরিয়াল সম্পূর্ণ বিনামূল্যে শেখা যায়।',
      },
      {
        question: 'আমি কীভাবে সার্টিফিকেট পাবো?',
        answer: 'যেকোনো কোর্সের সব অধ্যায় শেষ করে কুইজে পাস করলেই কোর্স পেজ থেকে প্রিন্টেবল সার্টিফিকেট তৈরি করা যাবে।',
      },
      {
        question: 'অনলাইন কম্পাইলারে কোন কোন ভাষা চলে?',
        answer: 'Python, JavaScript, TypeScript, HTML/CSS ও SQL সরাসরি ব্রাউজারে চলে, আর C, C++ ও Java ফ্রি সার্ভার রানারে চলে।',
      },
    ],
  },
  hi: {
    contactDesc:
      'किसी भी विषय में तुरंत मदद के लिए कभी भी PROPORIX AI ट्यूटर से पूछें, या सीधे हमारी टीम से संपर्क करें।',
    askTutor: 'PROPORIX AI ट्यूटर से पूछें',
    name: 'नाम',
    email: 'ईमेल',
    category: 'श्रेणी',
    subject: 'विषय',
    subjectPlaceholder: 'अपने प्रश्न का संक्षिप्त शीर्षक लिखें',
    message: 'संदेश',
    messagePlaceholder: 'अपना सवाल या समस्या स्पष्ट रूप से लिखें...',
    submitting: 'जमा हो रहा है...',
    replyLabel: 'उत्तर:',
    submittedUser: 'सपोर्ट टिकट जमा हो गया है और आपके खाते व PROPORIX सपोर्ट कतार में सहेज लिया गया है।',
    submittedGuest: 'सपोर्ट टिकट जमा हो गया है! आप एडमिन का उत्तर यहीं देख सकते हैं।',
    mediaHeading: 'सपोर्ट गाइड और ट्यूटोरियल',
    mediaSubtitle: 'यूज़र मैनुअल, FAQ PDF, ट्रबलशूटिंग फोटो और हेल्प वीडियो।',
    feedbackHeading: 'प्लेटफ़ॉर्म फ़ीडबैक',
    feedbackSubtitle: 'PROPORIX का अपना अनुभव साझा करें या सुधार के सुझाव दें।',
    faqs: [
      {
        question: 'क्या PROPORIX के सभी कोर्स निःशुल्क हैं?',
        answer: 'हाँ। सभी ट्रैक के कोर्स, हार्डवेयर गाइड, ऑनलाइन कंपाइलर और अध्ययन सामग्री पूरी तरह निःशुल्क हैं।',
      },
      {
        question: 'मुझे सर्टिफिकेट कैसे मिलेगा?',
        answer: 'किसी भी कोर्स के सभी पाठ पूरे करके क्विज़ पास करने के बाद कोर्स पेज से प्रिंटेबल सर्टिफिकेट प्राप्त किया जा सकता है।',
      },
      {
        question: 'ऑनलाइन कंपाइलर में कौन सी भाषाएँ चलती हैं?',
        answer: 'Python, JavaScript, TypeScript, HTML/CSS और SQL सीधे ब्राउज़र में, तथा C, C++ और Java मुफ़्त सर्वर रनर पर चलते हैं।',
      },
    ],
  },
};

export function HelpDeskPage() {
  const { activeLearner, openTutor, submitTicket, tickets, t, language } = useApp();
  const copy = HELP_COPY[language];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState(activeLearner?.name || '');
  const [email, setEmail] = useState(activeLearner?.email || '');
  const [category, setCategory] = useState<TicketCategory>('Course Question');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await submitTicket({ name, email, category, subject, message });
      setSubject('');
      setMessage('');
      setSubmittedMsg(activeLearner ? copy.submittedUser : copy.submittedGuest);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[78vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
            {t.helpDesk.pageTitle}
          </h1>
          <p className="text-[15.5px] text-slate-600 mt-2">{t.helpDesk.pageSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: FAQs + Contact */}
          <div className="lg:col-span-6 space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1528] mb-4">{t.helpDesk.faqTitle}</h2>
              <div className="divide-y divide-slate-200">
                {copy.faqs.map((faq, idx) => (
                  <div key={faq.question} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-[#0B1528] cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="text-sm text-slate-600 leading-relaxed mt-2">{faq.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[#0B1528] text-white rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold">{t.helpDesk.contactTitle}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{copy.contactDesc}</p>
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                {ACADEMY_OWNERS.map((person) => (
                  <div key={person.email} className="text-xs">
                    <span className="text-blue-300 font-semibold">{person.role}:</span>{' '}
                    <span className="text-white font-semibold">{person.name}</span>
                    <br />
                    <a
                      href={`mailto:${person.email}`}
                      className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white mt-0.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{person.email}</span>
                    </a>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openTutor({ context: 'Help Desk support' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#2563EB] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                {copy.askTutor}
              </button>
            </section>
          </div>

          {/* Right: Ticket Form */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[#0B1528]">{t.helpDesk.ticketFormTitle}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{copy.name}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{copy.email}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{copy.category}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TicketCategory)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {TICKET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{copy.subject}</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={copy.subjectPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{copy.message}</label>
                <textarea
                  required
                  maxLength={2000}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={copy.messagePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                {submitting ? copy.submitting : t.helpDesk.submitTicket}
              </button>

              {submittedMsg && (
                <p className="text-xs font-semibold text-emerald-700">{submittedMsg}</p>
              )}
            </form>

            {/* User Ticket Status List */}
            {tickets.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h2 className="text-base font-bold text-[#0B1528]">{t.helpDesk.yourTickets}</h2>
                <div className="divide-y divide-slate-100">
                  {tickets.map((tk) => (
                    <div key={tk.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0B1528]">{tk.subject}</span>
                        <span className="font-semibold text-[#1D4ED8]">{tk.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">{tk.category}</p>
                      {tk.adminReply && (
                        <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 mt-1">
                          <strong>{copy.replyLabel}</strong> {tk.adminReply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        <SectionMediaGallery
          section="help-desk"
          heading={copy.mediaHeading}
          subtitle={copy.mediaSubtitle}
        />

        <FeedbackSection
          heading={copy.feedbackHeading}
          subtitle={copy.feedbackSubtitle}
        />
      </div>
    </div>
  );
}
