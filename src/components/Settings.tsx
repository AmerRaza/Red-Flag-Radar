import { useState, useEffect } from 'react';
import { useTheme } from './ThemeProvider';
import BackupRestore from './BackupRestore';
import { isPinSet, setPin, removePin, verifyPin } from '../utils/pin';
import { haptic } from '../utils/haptics';
import { getGeminiApiKey, setGeminiApiKey } from '../utils/aiLocal';
import { useToast } from './Toast';

const POLICIES = [
  {
    title: 'Privacy Policy',
    description: 'How we handle your data',
    url: '/privacy-policy',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
  {
    title: 'Terms of Service',
    description: 'Rules for using the app',
    url: '/terms-of-service',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Refund Policy',
    description: 'Refund terms and conditions',
    url: '/refund-policy',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
];

const APP_INFO = [
  { label: 'Version', value: '1.0.0' },
  { label: 'Build', value: '2025.07' },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [expandedPolicy, setExpandedPolicy] = useState<string | null>(null);
  const [pinEnabled, setPinEnabled] = useState(isPinSet());
  const [showSetPin, setShowSetPin] = useState(false);
  const [showRemovePin, setShowRemovePin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState('');
  const [removePinInput, setRemovePinInput] = useState('');
  const [geminiKey, setGeminiKey] = useState(getGeminiApiKey());
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  useEffect(() => {
    setPinEnabled(isPinSet());
  }, [showSetPin, showRemovePin]);

  const handleSetPin = async () => {
    setPinError('');
    if (pinInput.length < 4) {
      setPinError('PIN must be at least 4 digits');
      return;
    }
    if (pinInput !== pinConfirm) {
      setPinError('PINs do not match');
      return;
    }
    haptic('success');
    await setPin(pinInput);
    setPinEnabled(true);
    setShowSetPin(false);
    setPinInput('');
    setPinConfirm('');
    window.dispatchEvent(new Event('pin-changed'));
  };

  const handleRemovePin = async () => {
    setPinError('');
    const valid = await verifyPin(removePinInput);
    if (!valid) {
      setPinError('Incorrect PIN');
      return;
    }
    haptic('medium');
    removePin();
    setPinEnabled(false);
    setShowRemovePin(false);
    setRemovePinInput('');
    window.dispatchEvent(new Event('pin-changed'));
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="font-fraunces text-[24px] font-semibold" style={{ fontFamily: "'Fraunces', serif" }}>
          Settings
        </div>
        <div className="text-xs text-[#655C54] mt-0.5">Manage your app preferences</div>
      </div>

      {/* Account Section */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">Account</div>
        </div>
        <div className="p-4">
          <div className="text-sm text-[#262220]">Local Storage Mode</div>
          <div className="text-xs text-[#655C54] mt-0.5">All data stays on your device</div>
        </div>
      </div>

      {/* App Lock Section */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">App Lock</div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm text-[#262220]">PIN Protection</div>
              <div className="text-xs text-[#655C54] mt-0.5">
                {pinEnabled ? 'App is locked with a PIN' : 'Require a PIN to open the app'}
              </div>
            </div>
            <button
              onClick={() => pinEnabled ? setShowRemovePin(true) : setShowSetPin(true)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                pinEnabled
                  ? 'bg-[#B1503A]/10 text-[#B1503A] hover:bg-[#B1503A]/20'
                  : 'bg-[#3F6E64] text-white hover:bg-[#3F6E64]/90'
              }`}
              style={{ minHeight: '40px' }}
            >
              {pinEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>

          {showSetPin && (
            <div className="bg-[#F7F4EE] rounded-lg p-4 space-y-3 animate-fade-in">
              <div className="text-xs font-semibold text-[#262220]">Set a new PIN</div>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-6 digit PIN"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                style={{ minHeight: '44px' }}
              />
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
                placeholder="Confirm PIN"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                style={{ minHeight: '44px' }}
              />
              {pinError && <div className="text-xs text-[#B1503A]">{pinError}</div>}
              <div className="flex gap-2">
                <button
                  onClick={() => { setShowSetPin(false); setPinInput(''); setPinConfirm(''); setPinError(''); }}
                  className="flex-1 py-2.5 rounded-lg border border-[#E4DDCE] text-[#655C54] text-xs font-semibold"
                  style={{ minHeight: '44px' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSetPin}
                  className="flex-1 py-2.5 rounded-lg bg-[#3F6E64] text-white text-xs font-semibold"
                  style={{ minHeight: '44px' }}
                >
                  Set PIN
                </button>
              </div>
            </div>
          )}

          {showRemovePin && (
            <div className="bg-[#FDF6F4] rounded-lg p-4 space-y-3 animate-fade-in">
              <div className="text-xs font-semibold text-[#262220]">Enter current PIN to disable</div>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={removePinInput}
                onChange={(e) => setRemovePinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter current PIN"
                className="w-full px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B1503A]/50"
                style={{ minHeight: '44px' }}
              />
              {pinError && <div className="text-xs text-[#B1503A]">{pinError}</div>}
              <div className="flex gap-2">
                <button
                  onClick={() => { setShowRemovePin(false); setRemovePinInput(''); setPinError(''); }}
                  className="flex-1 py-2.5 rounded-lg border border-[#E4DDCE] text-[#655C54] text-xs font-semibold"
                  style={{ minHeight: '44px' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemovePin}
                  className="flex-1 py-2.5 rounded-lg bg-[#B1503A] text-white text-xs font-semibold"
                  style={{ minHeight: '44px' }}
                >
                  Disable PIN
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Settings */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">AI Features</div>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <div className="text-sm text-[#262220]">Google Gemini API Key</div>
            <div className="text-xs text-[#655C54] mt-0.5">Required for AI pattern suggestions. Falls back to local matching if not set.</div>
          </div>
          <div className="flex gap-2">
            <input
              type={showGeminiKey ? 'text' : 'password'}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Enter your Gemini API key"
              className="flex-1 px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
              style={{ minHeight: '44px' }}
            />
            <button
              onClick={() => setShowGeminiKey(!showGeminiKey)}
              className="px-3 py-2 rounded-lg border border-[#E4DDCE] text-[#655C54] text-xs"
              style={{ minHeight: '44px' }}
            >
              {showGeminiKey ? 'Hide' : 'Show'}
            </button>
          </div>
          <button
            onClick={() => {
              haptic('success');
              setGeminiApiKey(geminiKey);
              showToast('API key saved');
            }}
            className="w-full py-2.5 rounded-lg bg-[#3F6E64] text-white text-xs font-semibold"
            style={{ minHeight: '44px' }}
          >
            Save API Key
          </button>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#3F6E64] hover:underline"
          >
            Get a free Gemini API key here →
          </a>
        </div>
      </div>

      {/* Data Section */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">Data</div>
        </div>
        <div className="p-4">
          <div className="text-sm text-[#262220] mb-1">Backup & Restore</div>
          <div className="text-xs text-[#655C54] mb-3">Export your data as JSON or restore from a previous backup.</div>
          <BackupRestore />
        </div>
      </div>

      {/* Appearance Section */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">Appearance</div>
        </div>
        <div className="p-4">
          <div className="text-sm text-[#262220] mb-3">Theme</div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setTheme('light')}
              className={`py-3 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                theme === 'light'
                  ? 'border-[#3F6E64] bg-[#DCE8E4] text-[#3F6E64]'
                  : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#3F6E64]/50'
              }`}
              style={{ minHeight: '48px' }}
            >
              ☀️ Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`py-3 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                theme === 'dark'
                  ? 'border-[#3F6E64] bg-[#DCE8E4] text-[#3F6E64]'
                  : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#3F6E64]/50'
              }`}
              style={{ minHeight: '48px' }}
            >
              🌙 Dark
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`py-3 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                theme === 'system'
                  ? 'border-[#3F6E64] bg-[#DCE8E4] text-[#3F6E64]'
                  : 'border-[#E4DDCE] bg-transparent text-[#655C54] hover:border-[#3F6E64]/50'
              }`}
              style={{ minHeight: '48px' }}
            >
              🖥️ System
            </button>
          </div>
        </div>
      </div>

      {/* Legal Section */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">Legal</div>
        </div>
        <div className="divide-y divide-[#E4DDCE]">
          {POLICIES.map((policy) => (
            <div key={policy.title}>
              <button
                onClick={() => setExpandedPolicy(expandedPolicy === policy.title ? null : policy.title)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-[#F7F4EE] transition-colors"
                style={{ fontFamily: 'inherit' }}
              >
                <div className="text-[#3F6E64]">{policy.icon}</div>
                <div className="flex-1">
                  <div className="text-sm text-[#262220]">{policy.title}</div>
                  <div className="text-xs text-[#655C54]">{policy.description}</div>
                </div>
                <svg
                  className={`w-4 h-4 text-[#655C54] transition-transform ${expandedPolicy === policy.title ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedPolicy === policy.title && (
                <div className="px-4 pb-4 pt-0">
                  <PolicyContent type={policy.title} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* App Info */}
      <div className="bg-white border border-[#E4DDCE] rounded-xl overflow-hidden mb-4">
        <div className="p-4 border-b border-[#E4DDCE]">
          <div className="text-xs font-semibold text-[#655C54] uppercase tracking-wider">About</div>
        </div>
        <div className="p-4 space-y-2">
          {APP_INFO.map((item) => (
            <div key={item.label} className="flex justify-between items-center">
              <span className="text-sm text-[#655C54]">{item.label}</span>
              <span className="text-sm text-[#262220] font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Note */}
      <div className="bg-[#DCE8E4] border border-[#3F6E64]/30 rounded-xl p-4 mb-4">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-[#3F6E64] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <div>
            <div className="text-sm font-semibold text-[#3F6E64]">Your data stays on your device</div>
            <div className="text-xs text-[#3F6E64]/80 mt-1">
              All journal entries, people profiles, and analytics are stored locally using IndexedDB. Nothing is sent to any server unless you explicitly use the AI suggestion feature.
            </div>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="text-center text-xs text-[#655C54] py-4">
        <div>Questions or concerns?</div>
        <a href="mailto:support@redflagradar.app" className="text-[#3F6E64] font-medium hover:underline">
          Contact Support
        </a>
      </div>
    </div>
  );
}

function PolicyContent({ type }: { type: string }) {
  const policies: Record<string, { title: string; content: string[] }> = {
    'Privacy Policy': {
      title: 'Privacy Policy',
      content: [
        'We respect your privacy. Red Flag Radar is designed as a private, local-first application.',
        'Data Storage: All your journal entries, people profiles, and analytics are stored locally on your device using IndexedDB. We do not have access to this data.',
        'AI Features: When you voluntarily use the AI Pattern Suggestion feature, your entry text is sent to Google (Gemini AI) for analysis only. This data is not stored by us or Google.',
        'We do not sell, trade, or rent your personal information to third parties.',
        'For complete details, please review our full Privacy Policy.',
      ],
    },
    'Terms of Service': {
      title: 'Terms of Service',
      content: [
        'By using Red Flag Radar, you agree to these terms.',
        'Not a Diagnostic Tool: This app is designed solely as a personal reflection and journaling aid. It is not a medical, psychological, or clinical diagnostic tool.',
        'Not Professional Advice: The app does not provide medical advice, psychological diagnosis, legal advice, or therapeutic intervention.',
        'AI Suggestions: AI-generated pattern suggestions are informational only and not definitive assessments.',
        'For complete details, please review our full Terms of Service.',
      ],
    },
    'Refund Policy': {
      title: 'Refund Policy',
      content: [
        'We want you to be satisfied with your purchase.',
        'Monthly Subscriptions: Full refund if requested within 7 days of initial purchase.',
        'Annual Subscriptions: Full refund if requested within 30 days. Prorated refund between 31-90 days (minus 15% processing fee).',
        'One-Time Purchases: Full refund within 30 days of purchase.',
        'For complete details, please review our full Refund Policy.',
      ],
    },
  };

  const policy = policies[type];
  if (!policy) return null;

  return (
    <div className="bg-[#F7F4EE] rounded-lg p-3 space-y-2">
      {policy.content.map((text, i) => (
        <p key={i} className="text-xs text-[#655C54] leading-relaxed">
          {text}
        </p>
      ))}
    </div>
  );
}
