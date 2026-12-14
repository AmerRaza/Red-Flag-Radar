import { useNavigate } from 'react-router-dom';

export default function RefundPolicy() {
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
        <h1 className="font-fraunces text-3xl font-bold text-[#262220] mb-2" style={{ fontFamily: "'Fraunces', serif" }}>Refund Policy</h1>
        <div className="text-xs text-[#655C54] mb-8">Last updated: July 2025</div>

        <div className="prose text-sm text-[#262220] leading-relaxed space-y-6">
          <p>We want you to be satisfied with your purchase.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Monthly Subscriptions</h2>
          <p>Full refund if requested within 7 days of initial purchase.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>Annual Subscriptions</h2>
          <p>Full refund if requested within 30 days. Prorated refund between 31–90 days (minus 15% processing fee).</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>One-Time Purchases</h2>
          <p>Full refund within 30 days of purchase.</p>

          <h2 className="font-fraunces text-lg font-semibold text-[#262220]" style={{ fontFamily: "'Fraunces', serif" }}>How to Request</h2>
          <p>To request a refund, contact us at <a href="mailto:support@redflagradar.app" className="text-[#3F6E64] underline">support@redflagradar.app</a> with your purchase details.</p>
        </div>
      </div>
    </div>
  );
}
