import { FormEvent, useEffect, useState } from 'react';
import { MessageSquareHeart, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FeedbackCategory, FeedbackItem, Language } from '../types';
import { apiFetch } from '../lib/api';

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Course Quality',
  'Online Compiler',
  'AI Tutor & Lab',
  'Hardware Guide',
  'UI & Animations',
  'General',
];

const COPY: Record<
  Language,
  {
    defaultHeading: string;
    defaultSubtitle: string;
    rating: string;
    name: string;
    namePh: string;
    email: string;
    category: string;
    feedback: string;
    feedbackPh: string;
    submit: string;
    submitting: string;
    emptyTitle: string;
    emptySub: string;
    errShort: string;
    errFail: string;
    errNet: string;
    okMsg: string;
    review: string;
    reviews: string;
  }
> = {
  en: {
    defaultHeading: 'Share Your Feedback',
    defaultSubtitle: 'Tell us what you love and what we should build next at PROPORIX.',
    rating: 'Your Rating',
    name: 'Name',
    namePh: 'Your name',
    email: 'Email (Optional)',
    category: 'Category',
    feedback: 'Feedback',
    feedbackPh: 'Share suggestions, ratings, or ideas for new courses and tools...',
    submit: 'Submit Feedback',
    submitting: 'Submitting...',
    emptyTitle: 'Be the first to share feedback',
    emptySub: 'Your reviews and suggestions appear right here and help improve PROPORIX for every learner.',
    errShort: 'Please enter your name and a short feedback message.',
    errFail: 'Could not save your feedback.',
    errNet: 'Network error while submitting feedback.',
    okMsg: 'Thank you! Your feedback has been submitted.',
    review: 'review',
    reviews: 'reviews',
  },
  bn: {
    defaultHeading: 'আপনার মতামত দিন',
    defaultSubtitle: 'PROPORIX কেমন লাগছে এবং আর কী তৈরি করা উচিত আমাদের জানান।',
    rating: 'আপনার রেটিং',
    name: 'নাম',
    namePh: 'আপনার নাম',
    email: 'ইমেইল (ঐচ্ছিক)',
    category: 'বিভাগ',
    feedback: 'মতামত',
    feedbackPh: 'নতুন কোর্স, টুল বা উন্নতির পরামর্শ লিখুন...',
    submit: 'মতামত জমা দিন',
    submitting: 'জমা হচ্ছে...',
    emptyTitle: 'প্রথম মতামত দিন',
    emptySub: 'আপনার রিভিউ ও পরামর্শ এখানে দেখা যাবে এবং সবার জন্য PROPORIX আরও ভালো করতে সাহায্য করবে।',
    errShort: 'অনুগ্রহ করে আপনার নাম ও একটি সংক্ষিপ্ত মতামত লিখুন।',
    errFail: 'মতামত সংরক্ষণ করা যায়নি।',
    errNet: 'মতামত পাঠানোর সময় নেটওয়ার্ক সমস্যা হয়েছে।',
    okMsg: 'ধন্যবাদ! আপনার মতামত সফলভাবে জমা হয়েছে।',
    review: 'রিভিউ',
    reviews: 'রিভিউ',
  },
  hi: {
    defaultHeading: 'अपनी प्रतिक्रिया साझा करें',
    defaultSubtitle: 'बताएं कि आपको PROPORIX में क्या पसंद आया और आगे हम क्या बनाएं।',
    rating: 'आपकी रेटिंग',
    name: 'नाम',
    namePh: 'आपका नाम',
    email: 'ईमेल (वैकल्पिक)',
    category: 'श्रेणी',
    feedback: 'प्रतिक्रिया',
    feedbackPh: 'नए कोर्स, टूल या सुधार के लिए अपने सुझाव साझा करें...',
    submit: 'प्रतिक्रिया भेजें',
    submitting: 'भेजा जा रहा है...',
    emptyTitle: 'सबसे पहले प्रतिक्रिया दें',
    emptySub: 'आपकी समीक्षाएं और सुझाव यहां दिखते हैं और सभी छात्रों के लिए PROPORIX बेहतर बनाते हैं।',
    errShort: 'कृपया अपना नाम और एक संक्षिप्त प्रतिक्रिया लिखें।',
    errFail: 'आपकी प्रतिक्रिया सहेजी नहीं जा सकी।',
    errNet: 'प्रतिक्रिया भेजते समय नेटवर्क त्रुटि हुई।',
    okMsg: 'धन्यवाद! आपकी प्रतिक्रिया सफलतापूर्वक जमा हो गई।',
    review: 'समीक्षा',
    reviews: 'समीक्षाएं',
  },
};

export function FeedbackSection({
  heading,
  subtitle,
}: {
  heading?: string;
  subtitle?: string;
}) {
  const { activeLearner, language } = useApp();
  const c = COPY[language];
  const resolvedHeading = heading || c.defaultHeading;
  const resolvedSubtitle = subtitle || c.defaultSubtitle;
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [total, setTotal] = useState(0);
  const [averageRating, setAverageRating] = useState(0);

  const [name, setName] = useState(activeLearner?.name || '');
  const [email, setEmail] = useState(activeLearner?.email || '');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState<FeedbackCategory>('Course Quality');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    apiFetch('/api/feedback')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: FeedbackItem[]; total?: number; averageRating?: number } | null) => {
        if (!data) return;
        setItems(Array.isArray(data.items) ? data.items : []);
        setTotal(typeof data.total === 'number' ? data.total : 0);
        setAverageRating(typeof data.averageRating === 'number' ? data.averageRating : 0);
      })
      .catch(() => {
        // leave empty cleanly
      });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);
    if (!name.trim() || message.trim().length < 5) {
      setFeedbackMsg({ ok: false, text: c.errShort });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          rating,
          category,
          message: message.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: FeedbackItem;
        error?: string;
      };
      if (!res.ok || !data.item) {
        setFeedbackMsg({ ok: false, text: data.error || c.errFail });
        return;
      }

      setItems((prev) => {
        const next = [data.item!, ...prev];
        const nextTotal = total + 1;
        const nextAvg = Number(
          ((averageRating * total + data.item!.rating) / nextTotal).toFixed(1),
        );
        setTotal(nextTotal);
        setAverageRating(nextAvg);
        return next;
      });
      setMessage('');
      setRating(5);
      setFeedbackMsg({ ok: true, text: c.okMsg });
    } catch {
      setFeedbackMsg({ ok: false, text: c.errNet });
    } finally {
      setSubmitting(false);
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <section className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1528] tracking-tight">
            {resolvedHeading}
          </h2>
          <p className="text-[15px] text-slate-600 mt-1.5">{resolvedSubtitle}</p>
        </div>

        {total > 0 && (
          <div className="inline-flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shrink-0">
            <div className="flex items-center gap-0.5 text-[#1D4ED8]">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className="w-4 h-4"
                  fill={n <= Math.round(averageRating) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <div className="text-xs text-slate-600">
              <strong className="text-[#0B1528] tabular-nums">{averageRating.toFixed(1)}</strong> / 5
              <span className="text-slate-400"> · {total} {total === 1 ? c.review : c.reviews}</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">{c.rating}</label>
            <div className="flex items-center gap-1.5" role="radiogroup" aria-label={c.rating}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  aria-checked={rating === star}
                  role="radio"
                  className="p-1 rounded-lg hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= displayRating ? 'text-[#1D4ED8]' : 'text-slate-300'
                    }`}
                    fill={star <= displayRating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-[#0B1528] tabular-nums">
                {displayRating} / 5
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{c.name}</label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={c.namePh}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{c.email}</label>
              <input
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{c.category}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {FEEDBACK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{c.feedback}</label>
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={c.feedbackPh}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          {feedbackMsg && (
            <p
              className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                feedbackMsg.ok
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {feedbackMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer btn-shine"
          >
            {submitting ? c.submitting : c.submit}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {items.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
              <MessageSquareHeart className="w-8 h-8 text-[#DC2626] mx-auto" />
              <p className="text-sm font-bold text-[#0B1528]">{c.emptyTitle}</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">{c.emptySub}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.slice(0, 6).map((item, idx) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 card-lift animate-fade-up flex flex-col"
                  style={{ animationDelay: `${Math.min(idx * 60, 240)}ms` }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-0.5 text-[#1D4ED8]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="w-3.5 h-3.5"
                          fill={star <= item.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-semibold text-[#059669]">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed flex-1 mb-3">
                    &ldquo;{item.message}&rdquo;
                  </p>
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#0B1528]">{item.name}</span>
                    <time className="tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
