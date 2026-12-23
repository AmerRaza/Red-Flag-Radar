import { useState } from 'react';

const STORAGE_KEY = 'red-flag-radar-privacy-notice-accepted';

export function shouldShowPrivacyNotice(): boolean {
  return !localStorage.getItem(STORAGE_KEY);
}

interface PrivacyNoticeProps {
  onAccept: () => void;
}

export default function PrivacyNotice({ onAccept }: PrivacyNoticeProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleAccept = () => {
    localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    setIsExiting(true);
    setTimeout(() => onAccept(), 200);
  };

  return (
    <div
      className={`fixed inset-0 z-[95] bg-[rgba(38,34,32,0.45)] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
      style={{ fontFamily: "'Inter', sans-serif" }}
      role="dialog"
      aria-modal="true"
      aria-label="Privacy and storage notice"
    >
      <div className="bg-[#FFFFFF] rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl">
        <div className="p-6 pb-4 border-b border-[#E4DDCE]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#DCE8E4] flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-[#3F6E64]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V7l-8-4-8 4v5c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>
                Privacy & storage
              </h2>
              <p className="text-sm text-[#655C54] mt-1">
                Before you start, here’s how your data is handled.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4 text-sm text-[#3A3634] leading-relaxed">
          <div className="flex gap-3">
            <span className="text-[#3F6E64] font-semibold mt-0.5">•</span>
            <p><strong className="text-[#262220]">Stored on this device only.</strong> Your journal entries, people, and settings are saved in your browser’s local storage (IndexedDB) on this device. There is no account and no cloud sync.</p>
          </div>
          <div className="flex gap-3">
            <span className="text-[#3F6E64] font-semibold mt-0.5">•</span>
            <p><strong className="text-[#262220]">You control your data.</strong> You can export or back up your data from Settings. Clearing browser data or uninstalling the browser can remove your local data, so keep backups if it matters to you.</p>
          </div>
          <div className="flex gap-3">
            <span className="text-[#3F6E64] font-semibold mt-0.5">•</span>
            <p><strong className="text-[#262220]">AI is optional.</strong> If you use AI suggestions, the text you submit is sent to the AI provider using the API key you provide. If you don’t use AI, your entries stay on your device.</p>
          </div>
          <div className="flex gap-3">
            <span className="text-[#3F6E64] font-semibold mt-0.5">•</span>
            <p><strong className="text-[#262220]">Not an emergency service.</strong> This app is a personal reflection tool, not medical, legal, or safety advice. If you feel unsafe, contact local emergency services.</p>
          </div>
        </div>

        <div className="p-6 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <button
            onClick={handleAccept}
            className="w-full py-3.5 rounded-xl bg-[#3F6E64] text-white font-semibold text-sm hover:bg-[#345D54] transition-colors"
            style={{ fontFamily: 'inherit', minHeight: '48px' }}
          >
            I understand
          </button>
          <p className="text-xs text-[#655C54] text-center mt-3">
            You can review the full policy in the Privacy Policy page.
          </p>
        </div>
      </div>
    </div>
  );
}
