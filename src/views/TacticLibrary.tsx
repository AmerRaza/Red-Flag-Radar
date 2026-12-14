import { TACTICS } from '../data/tactics';

const TACTIC_COLORS: Record<string, { bg: string; border: string; accent: string }> = {
  gaslighting: { bg: 'bg-[#FDF6F4]', border: 'border-[#B1503A]/20', accent: '#B1503A' },
  goalposts: { bg: 'bg-[#FDF8E8]', border: 'border-[#B8860B]/20', accent: '#B8860B' },
  lovebomb: { bg: 'bg-[#FDF2F0]', border: 'border-[#C06050]/20', accent: '#C06050' },
  bandwagon: { bg: 'bg-[#F4F7F2]', border: 'border-[#5E7C4F]/20', accent: '#5E7C4F' },
  toneshift: { bg: 'bg-[#F3DED8]', border: 'border-[#B1503A]/20', accent: '#B1503A' },
  guilt: { bg: 'bg-[#EFEAE0]', border: 'border-[#655C54]/20', accent: '#655C54' },
  silent: { bg: 'bg-[#F4F8F6]', border: 'border-[#3F6E64]/20', accent: '#3F6E64' },
  unauthorized: { bg: 'bg-[#FDF2F0]', border: 'border-[#C06050]/20', accent: '#C06050' },
  'boundary-break': { bg: 'bg-[#F3DED8]', border: 'border-[#B1503A]/20', accent: '#B1503A' },
};

const ESCALATION_SIGNS = [
  { icon: '🔒', text: 'Controls access to money, transportation, or phone' },
  { icon: '🚪', text: 'Prevents you from leaving or seeing people' },
  { icon: '📞', text: 'Monitors your calls, messages, or location' },
  { icon: '👊', text: 'Threatens you, your pets, or people you care about' },
  { icon: '📉', text: 'Escalation regardless of your approach — nothing de-escalates' },
  { icon: '🔄', text: 'Cycle of harm, apology, and repetition' },
];

export default function TacticLibrary() {
  const tactics = TACTICS.filter(t => t.id !== 'unsure');

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="font-fraunces text-[24px] font-semibold" style={{ fontFamily: "'Fraunces', serif" }}>
          Tactic Library
        </div>
        <div className="text-xs text-[#655C54] mt-0.5">
          9 manipulation patterns — what they look like and how to respond.
        </div>
      </div>

      {/* Tactics */}
      <div className="space-y-4">
        {tactics.map((tactic, i) => {
          const colors = TACTIC_COLORS[tactic.id] || { bg: 'bg-white', border: 'border-[#E4DDCE]', accent: '#655C54' };
          return (
            <div
              key={tactic.id}
              className={`${colors.bg} border ${colors.border} rounded-xl p-5 transition-shadow hover:shadow-sm`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
                  style={{ backgroundColor: colors.accent }}
                >
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#262220]">{tactic.name}</div>
                </div>
              </div>

              <div className="ml-11 space-y-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: colors.accent }}>
                    The Tell
                  </div>
                  <div className="text-sm text-[#262220] leading-relaxed">{tactic.tell}</div>
                </div>

                {tactic.script && (
                  <div className="bg-white/60 rounded-lg p-3 border border-white/80">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                      Suggested Response
                    </div>
                    <div className="text-sm text-[#3F6E64] italic leading-relaxed">
                      "{tactic.script}"
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* "Unsure" card */}
      <div className="mt-4 bg-white border border-[#E4DDCE] rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#DCE8E4] flex items-center justify-center flex-shrink-0 text-[#3F6E64] font-bold text-sm">
            ?
          </div>
          <div>
            <div className="font-semibold text-sm text-[#262220]">Not sure / No clear match</div>
            <div className="text-sm text-[#655C54] mt-1 leading-relaxed">
              Doesn't clearly match any pattern, or reads as a normal one-off moment. Still worth logging — patterns become visible over time.
            </div>
          </div>
        </div>
      </div>

      {/* Escalation card */}
      <div className="mt-6 bg-[#FDF2F2] border border-[#B1503A]/20 rounded-xl overflow-hidden">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-[#B1503A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="font-fraunces font-semibold text-[#B1503A]" style={{ fontFamily: "'Fraunces', serif" }}>
              When it's bigger than a pattern
            </div>
          </div>
          <div className="text-sm text-[#655C54] leading-relaxed mb-4">
            Some behaviors aren't patterns — they're <strong className="text-[#B1503A]">red flags for safety</strong>. If any of these are present, the situation may be abusive regardless of how often the tactic appears:
          </div>
          <div className="space-y-2.5">
            {ESCALATION_SIGNS.map((sign) => (
              <div key={sign.text} className="flex items-start gap-2.5">
                <span className="text-base flex-shrink-0 mt-0.5">{sign.icon}</span>
                <div className="text-sm text-[#262220]">{sign.text}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#B1503A]/10 px-5 py-4 border-t border-[#B1503A]/10">
          <div className="text-sm text-[#B1503A] font-semibold mb-1">Need help?</div>
          <div className="text-xs text-[#655C54] leading-relaxed mb-3">
            If you're in danger or need someone to talk to, these resources are free, confidential, and available 24/7:
          </div>
          <div className="space-y-2">
            <a
              href="https://www.thehotline.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-[#B1503A] font-medium hover:underline"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              National Domestic Violence Hotline — 1-800-799-7233
            </a>
            <a
              href="https://www.crisistextline.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-[#B1503A] font-medium hover:underline"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Crisis Text Line — Text HOME to 741741
            </a>
          </div>
        </div>
      </div>

      {/* Boundary Violation Guidance */}
      <div className="mt-6 bg-[#F4F8F6] border border-[#3F6E64]/20 rounded-xl overflow-hidden">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-[#3F6E64]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <div className="font-fraunces font-semibold text-[#3F6E64]" style={{ fontFamily: "'Fraunces', serif" }}>
              Dealing with Boundary Violations
            </div>
          </div>
          <div className="text-sm text-[#262220] leading-relaxed mb-4">
            When someone crosses a boundary you set — especially an employee or person in your care — here's how to respond:
          </div>
          <div className="space-y-3">
            <div className="bg-white rounded-lg p-3 border border-[#3F6E64]/10">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                1. Document the Violation
              </div>
              <div className="text-sm text-[#262220]">
                Log exactly what happened, when, and what the boundary was. Be specific about what was agreed upon beforehand.
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-[#3F6E64]/10">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                2. Address It Directly
              </div>
              <div className="text-sm text-[#262220]">
                State the boundary clearly: "We agreed on [X]. You did [Y]. I need you to follow what we agreed on."
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-[#3F6E64]/10">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                3. Set Consequences
              </div>
              <div className="text-sm text-[#262220]">
                If the boundary is crossed again, define what will happen: "If this happens again, I will [take specific action]."
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-[#3F6E64]/10">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                4. Follow Through
              </div>
              <div className="text-sm text-[#262220]">
                If the violation repeats, enforce the consequence. Without follow-through, boundaries lose their meaning.
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-[#3F6E64]/10">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#3F6E64] mb-1">
                5. Re-evaluate the Relationship
              </div>
              <div className="text-sm text-[#262220]">
                If boundaries are repeatedly broken despite clear communication, consider whether this person should remain in this role.
              </div>
            </div>
           </div>
        </div>
      </div>
    </div>
  );
}
