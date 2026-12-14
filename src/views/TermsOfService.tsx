import { useNavigate } from 'react-router-dom';

export default function TermsOfService() {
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
        <h1 className="font-fraunces text-3xl font-bold text-[#262220] mb-2" style={{ fontFamily: "'Fraunces', serif" }}>Terms of Service</h1>
        <div className="text-xs text-[#655C54] mb-8">Last updated: July 2025</div>

        <div className="prose text-sm text-[#262220] leading-relaxed space-y-6">
          <p>By using Red Flag Radar, you agree to these terms.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Not a Diagnostic Tool</h2>
          <p>This app is designed solely as a personal reflection and journaling aid. It is not a medical, psychological, or clinical diagnostic tool. It does not provide diagnoses of any kind.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Not Professional Advice</h2>
          <p>The app does not provide medical advice, psychological diagnosis, legal advice, or therapeutic intervention. If you are in danger or need professional help, please contact emergency services or a licensed professional.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>AI Suggestions</h2>
          <p>AI-generated pattern suggestions are informational only and not definitive assessments. They should not be used as the basis for any decision regarding your safety or relationships.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>User Responsibility</h2>
          <p>You are solely responsible for how you use the information in this app. The app stores data locally on your device and does not back it up to any server.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Limitation of Liability</h2>
          <p>To the fullest extent permitted by law, Red Flag Radar shall not be liable for any damages arising from your use of the app.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Contact</h2>
          <p>If you have questions about these terms, contact us at <a href="mailto:legal@redflagradar.app" className="text-[#3F6E64] underline">legal@redflagradar.app</a>.</p>
        </div>
      </div>
    </div>
  );
}
