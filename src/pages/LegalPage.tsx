import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { navigate } = useApp();

  return (
    <div className="bg-slate-50 min-h-[70vh] py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B1528] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <article className="bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
          <h1 className="text-3xl font-extrabold text-[#0B1528]">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 2026</p>

          {type === 'privacy' ? (
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                PROPORIX stores only the information required to save your learning progress, bookmarked courses, quiz scores, completion certificates, and submitted Help Desk tickets.
              </p>
              <p>
                When browsing without signing in, demo learning progress and language preferences remain stored locally in your browser via localStorage.
              </p>
              <p>
                When signed in with Google through Firebase Authentication, your private progress document is scoped exclusively to your account ID and protected by Firestore security rules. Newsletter emails and support ticket details are never exposed to other learners.
              </p>
              <p>
                Messages sent to the PROPORIX AI Tutor are processed statelessly on the server to generate your study response and are not published publicly.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                All free courses, lessons, hardware guides, and reference materials on PROPORIX are provided for educational and personal skill-building purposes worldwide.
              </p>
              <p>
                When using the Online Code Compiler or submitting Help Desk tickets, please refrain from abusive traffic, malicious scripts, or sharing sensitive credentials or personal secrets.
              </p>
              <p>
                Course completion certificates indicate completion of the self-paced chapters and quiz inside PROPORIX Digital Academy and do not constitute formal accredited university degrees.
              </p>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
