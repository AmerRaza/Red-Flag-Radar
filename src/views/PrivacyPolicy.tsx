import { useNavigate } from 'react-router-dom';

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper">
      <nav className="flex items-center justify-between px-6 py-4 max-w-4xl mx-auto border-b border-[#E4DDCE]">
        <button onClick={() => navigate('/')} className="font-fraunces font-semibold text-xl" style={{ fontFamily: "'Fraunces', serif" }}>
          Red Flag Radar
        </button>
        <button onClick={() => navigate('/')} className="text-sm text-[#3F6E64] font-medium hover:underline">
          ← Back to Home
        </button>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-fraunces text-3xl font-bold text-[#262220] mb-2" style={{ fontFamily: "'Fraunces', serif" }}>Privacy Policy</h1>
        <div className="text-xs text-[#655C54] mb-8">Last updated: July 2025</div>

        <div className="prose text-sm text-[#262220] leading-relaxed space-y-6">
          <p>We respect your privacy. Red Flag Radar is designed as a private, local-first application.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Data Storage</h2>
          <p>All your journal entries, people profiles, and analytics are stored locally on your device using IndexedDB. We do not have access to this data. Nothing is transmitted to any server unless you explicitly use the AI suggestion feature.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>AI Features</h2>
          <p>When you voluntarily use the AI Pattern Suggestion feature, your entry text is sent to Anthropic (Claude AI) for analysis only. This data is not stored by us or Anthropic beyond the duration of the request. The AI feature requires you to provide your own API key.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Data Sharing</h2>
          <p>We do not sell, trade, or rent your personal information to third parties. We do not use analytics trackers or advertising pixels.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Data Export</h2>
          <p>You can export your data at any time as a JSON file from the Settings page. You can also delete all your data at any time.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Changes to This Policy</h2>
          <p>If we update this privacy policy, we will post the changes on this page with an updated date.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Contact</h2>
          <p>If you have questions about this policy, contact us at <a href="mailto:privacy@redflagradar.app" className="text-[#3F6E64] underline">privacy@redflagradar.app</a>.</p>
        </div>
      </div>
    </div>
  );
}
