import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in');
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function RevealDiv({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useReveal();
  return (
    <div ref={ref} data-reveal className={className} {...props}>
      {children}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--paper)', color: 'var(--ink)', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        :root {
          --paper: #F7F4EE;
          --paper-deep: #F0EBDF;
          --card: #FFFFFF;
          --ink: #262220;
          --ink-soft: #655C54;
          --ink-faint: #9A8F81;
          --border: #E4DDCE;
          --teal: #3F6E64;
          --teal-deep: #2E5049;
          --teal-soft: #DCE8E4;
          --brick: #B1503A;
          --brick-soft: #F3DED8;
          --sage: #5E7C4F;
          --sage-soft: #E4EADC;
          --gold: #B08A2E;
          --shadow: 0 1px 2px rgba(38,34,32,0.04), 0 8px 24px rgba(38,34,32,0.06);
        }
        [data-reveal] { opacity: 0; transform: translateY(14px); transition: opacity .6s ease, transform .6s ease; }
        [data-reveal].in { opacity: 1; transform: translateY(0); }
        @media (prefers-reduced-motion: reduce) {
          [data-reveal] { opacity: 1; transform: none; transition: none; }
        }
        .radar-shape {
          fill: var(--brick); fill-opacity: 0.22; stroke: var(--brick); stroke-width: 1.6;
          stroke-linejoin: round; stroke-dasharray: 600; stroke-dashoffset: 600;
          animation: draw 1.6s ease forwards .3s;
        }
        @keyframes draw { to { stroke-dashoffset: 0; } }
        .radar-live::before {
          content: ""; width: 6px; height: 6px; border-radius: 50%;
          background: var(--sage); animation: pulse 2s infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:.35;} }
        .eyebrow::before {
          content: ""; width: 6px; height: 6px; border-radius: 50%;
          background: var(--brick); display: inline-block;
        }
      `}</style>

      {/* NAV */}
      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(247,244,238,0.86)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border)' }}>
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', maxWidth: 1120, margin: '0 auto' }}>
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 9, fontFamily: "'Fraunces',serif", fontWeight: 600, fontSize: 18, textDecoration: 'none', color: 'var(--ink)' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <polygon points="11,2 19,8 16,18 6,18 3,8" stroke="#3F6E64" strokeWidth="1.6" fill="#DCE8E4"/>
              <polygon points="11,7 15,10 13.5,15 8.5,15 7,10" stroke="#B1503A" strokeWidth="1.4" fill="#F3DED8"/>
            </svg>
            Red Flag Radar
          </a>
          <div className="hidden md:flex" style={{ gap: 28, alignItems: 'center' }}>
            <a href="#method" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)', textDecoration: 'none' }}>How it works</a>
            <a href="#features" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)', textDecoration: 'none' }}>Features</a>
            <a href="#privacy" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)', textDecoration: 'none' }}>Privacy</a>
            <a href="#pricing" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)', textDecoration: 'none' }}>Pricing</a>
            <a href="#faq" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)', textDecoration: 'none' }}>FAQ</a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => navigate('/app')} style={{ padding: '9px 14px', borderRadius: 9, border: '1px solid transparent', background: 'var(--teal)', color: '#fff', fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 13, cursor: 'pointer', textDecoration: 'none' }}>Start free</button>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section style={{ padding: '76px 0 60px', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 56, alignItems: 'center' }} className="hero-grid">
          <div>
            <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Private pattern journal
            </span>
            <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(34px,5vw,54px)', fontWeight: 600, lineHeight: 1.06, margin: '16px 0 20px' }}>
              The three seconds <em style={{ fontStyle: 'italic', color: 'var(--brick)' }}>before</em> you decide.
            </h1>
            <p style={{ fontSize: 17, color: 'var(--ink-soft)', maxWidth: 480, lineHeight: 1.6 }}>
              Red Flag Radar helps you notice manipulation patterns in real time, log them privately, and see the shape of what's happening — before you talk yourself out of what you already noticed.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/app')} style={{ padding: '11px 18px', borderRadius: 9, border: '1px solid transparent', background: 'var(--teal)', color: '#fff', fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>Start free</button>
              <a href="#method" style={{ padding: '11px 18px', borderRadius: 9, border: '1px solid var(--border)', background: 'transparent', color: 'var(--ink)', fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>See how it works</a>
            </div>
            <div style={{ marginTop: 22, fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: 'var(--ink-faint)' }}>
              NO ACCOUNT REQUIRED TO TRY &nbsp;·&nbsp; YOUR ENTRIES ARE NEVER SOLD OR SHARED
            </div>
          </div>

          <RevealDiv style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, boxShadow: 'var(--shadow)', padding: '22px 22px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Pattern Radar — Jordan</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-faint)', marginTop: 2 }}>Built from 6 logged entries</div>
              </div>
              <div className="radar-live" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 10.5, color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: 6 }}>live</div>
            </div>
            <svg viewBox="0 0 260 240" width="100%" height="220">
              <g textAnchor="middle" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 9.5, fill: 'var(--ink-soft)' }}>
                <polygon points="130,20 220,80 190,180 70,180 40,80" fill="none" stroke="var(--border)" strokeWidth="1"/>
                <polygon points="130,52 178,90 160,158 100,158 82,90" fill="none" stroke="var(--border)" strokeWidth="1"/>
                <text x="130" y="14">Gaslighting</text>
                <text x="228" y="78">Goalposts</text>
                <text x="205" y="196">Tone shift</text>
                <text x="70" y="196">Guilt-trip</text>
                <text x="30" y="78">Silence</text>
              </g>
              <polygon className="radar-shape" points="130,34 200,86 178,166 96,166 60,90"/>
            </svg>
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed var(--border)', fontSize: 11.5, color: 'var(--ink-faint)', lineHeight: 1.5 }}>
              Shape grows with repetition, not with any single moment — one hard conversation is never proof on its own.
            </div>
          </RevealDiv>
        </div>
      </section>

      {/* WHY */}
      <section style={{ padding: '72px 0', background: 'var(--paper-deep)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }} className="why-grid">
          <div>
            <blockquote style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 500, fontSize: 'clamp(20px,2.6vw,26px)', lineHeight: 1.4, color: 'var(--ink)', margin: 0 }}>
              "I knew something was off before I could explain why."
            </blockquote>
            <div style={{ marginTop: 14, fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, color: 'var(--ink-faint)' }}>— what most people say, looking back</div>
          </div>
          <div>
            <p style={{ color: 'var(--ink-soft)', fontSize: 15, lineHeight: 1.7, marginBottom: 14 }}>
              Manipulation rarely announces itself. It arrives disguised as a bad day, a joke, an isolated moment that's easy to excuse on its own — which is exactly why it's so hard to catch while it's happening.
            </p>
            <p style={{ color: 'var(--ink-soft)', fontSize: 15, lineHeight: 1.7 }}>
              Red Flag Radar is built around a simple idea: the feeling that something's off is real information, even before you can fully explain it. You just need somewhere to put it down — and a way to see the pattern once there's more than one moment to look at.
            </p>
          </div>
        </div>
      </section>

      {/* METHOD */}
      <section id="method" style={{ padding: '72px 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <RevealDiv className="section-head" style={{ maxWidth: 620, marginBottom: 44 }}>
            <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>The method</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 600, marginTop: 12, lineHeight: 1.15 }}>Three steps, usable in the middle of a real conversation.</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: 15.5, marginTop: 12, lineHeight: 1.6 }}>This is the 3-Second Rule — the pause most people skip, turned into something you can actually do.</p>
          </RevealDiv>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }} className="steps-grid">
            {STEPS.map((step) => (
              <RevealDiv key={step.num} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '26px 22px' }}>
                <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: 'var(--brick)', letterSpacing: '.06em' }}>{step.num}</div>
                <h3 style={{ fontFamily: "'Fraunces',serif", fontSize: 19, marginTop: 10, fontWeight: 600 }}>{step.title}</h3>
                <p style={{ fontSize: 13.8, color: 'var(--ink-soft)', marginTop: 8, lineHeight: 1.6 }}>{step.desc}</p>
                <div style={{ marginTop: 14, fontSize: 12.5, fontStyle: 'italic', color: 'var(--teal-deep)', background: 'var(--teal-soft)', padding: '8px 10px', borderRadius: 8 }}>{step.script}</div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: '72px 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <RevealDiv className="section-head" style={{ maxWidth: 620, marginBottom: 44 }}>
            <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>What's inside</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 600, marginTop: 12, lineHeight: 1.15 }}>Everything the framework needs, none of what it doesn't.</h2>
          </RevealDiv>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18 }} className="features-grid">
            {FEATURES.map((f) => (
              <RevealDiv key={f.title} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 22, transition: 'transform .18s ease, box-shadow .18s ease' }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, background: f.iconBg }}>
                  <span style={{ fontSize: 18 }}>{f.icon}</span>
                </div>
                <h3 style={{ fontSize: 15.5, fontWeight: 600, fontFamily: "'Inter',sans-serif", margin: 0 }}>{f.title}</h3>
                <p style={{ fontSize: 13.3, color: 'var(--ink-soft)', marginTop: 7, lineHeight: 1.6 }}>{f.desc}</p>
                {f.tags && (
                  <div style={{ marginTop: 8 }}>
                    {f.tags.map((tag) => (
                      <span key={tag} style={{ display: 'inline-block', fontFamily: "'IBM Plex Mono',monospace", fontSize: 10.5, padding: '3px 8px', borderRadius: 999, background: 'var(--brick-soft)', color: 'var(--brick)', margin: '2px 4px 0 0' }}>{tag}</span>
                    ))}
                  </div>
                )}
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section id="privacy" style={{ padding: '72px 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <RevealDiv style={{ background: 'var(--teal-deep)', color: '#F2F0E9', borderRadius: 20, padding: '52px 40px' }} className="privacy-block">
            <div style={{ maxWidth: 560 }}>
              <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: '#B9D6CC', display: 'inline-flex', alignItems: 'center', gap: 8 }}>Built differently, on purpose</span>
              <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(24px,3vw,32px)', fontWeight: 600, marginTop: 12, color: '#fff' }}>This is your record, not a surveillance tool.</h2>
              <p style={{ color: '#CFE0DA', marginTop: 12, fontSize: 15, lineHeight: 1.6 }}>
                A lot of "red flag" apps read your partner's actual messages. Red Flag Radar doesn't — because a tool meant to protect your judgment shouldn't need to compromise someone else's privacy to do it.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 28px', marginTop: 32 }} className="privacy-list">
              {PRIVACY_ITEMS.map((item) => (
                <div key={item.title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
                    <path d="M5 13l4 4L19 7" stroke="#EBD9A0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <p style={{ fontSize: 13.8, color: '#E4EDE9', lineHeight: 1.55 }}>
                    <strong style={{ color: '#fff', display: 'block', fontSize: 14.5, marginBottom: 2, fontWeight: 600 }}>{item.title}</strong>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </RevealDiv>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: '72px 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <RevealDiv className="section-head" style={{ maxWidth: 620, marginBottom: 44 }}>
            <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>Pricing</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 600, marginTop: 12, lineHeight: 1.15 }}>Start free. Upgrade when the pattern is worth tracking closely.</h2>
          </RevealDiv>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, alignItems: 'stretch' }} className="pricing-grid">
            {PLANS.map((plan) => (
              <RevealDiv key={plan.name} style={{
                background: 'var(--card)', border: `1px solid ${plan.featured ? 'var(--brick)' : 'var(--border)'}`,
                borderRadius: 16, padding: '28px 24px', display: 'flex', flexDirection: 'column',
                boxShadow: plan.featured ? '0 0 0 1px var(--brick), var(--shadow)' : 'none', position: 'relative'
              }}>
                {plan.badge && (
                  <div style={{ position: 'absolute', top: -11, left: 24, background: 'var(--brick)', color: '#fff', fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, letterSpacing: '.06em', padding: '4px 9px', borderRadius: 999, textTransform: 'uppercase' }}>{plan.badge}</div>
                )}
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 20, fontWeight: 600 }}>{plan.name}</div>
                <div style={{ fontSize: 12.8, color: 'var(--ink-faint)', marginTop: 4 }}>{plan.desc}</div>
                <div style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 5 }}>
                  <span style={{ fontFamily: "'Fraunces',serif", fontSize: 38, fontWeight: 600 }}>{plan.price}</span>
                  {plan.per && <span style={{ fontSize: 13, color: 'var(--ink-faint)' }}>{plan.per}</span>}
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0 0', flex: 1 }}>
                  {plan.features.map((feat, i) => (
                    <li key={feat} style={{ fontSize: 13.3, color: 'var(--ink-soft)', padding: '8px 0', borderTop: i === 0 ? 'none' : '1px solid var(--border)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      {feat}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate('/app')}
                  style={{
                    marginTop: 22, width: '100%', padding: '11px 18px', borderRadius: 9,
                    border: plan.featured ? '1px solid transparent' : '1px solid var(--border)',
                    background: plan.featured ? 'var(--teal)' : 'transparent',
                    color: plan.featured ? '#fff' : 'var(--ink)',
                    fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer'
                  }}
                >
                  {plan.cta}
                </button>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '72px 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <RevealDiv className="section-head" style={{ maxWidth: 620, marginBottom: 44 }}>
            <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>Before you start</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 600, marginTop: 12, lineHeight: 1.15 }}>A few things worth knowing.</h2>
          </RevealDiv>
          <div style={{ maxWidth: 760 }}>
            {FAQS.map((faq, i) => (
              <RevealDiv key={i} style={{ borderTop: i === 0 ? '1px solid var(--border)' : 'none', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 16.5, fontWeight: 600 }}>{faq.q}</div>
                <div style={{ fontSize: 14, color: 'var(--ink-soft)', marginTop: 8, lineHeight: 1.65, maxWidth: 640 }}>{faq.a}</div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: 'center', padding: '80px 24px' }}>
        <span className="eyebrow" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11.5, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--teal-deep)', display: 'inline-flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>Ready when you are</span>
        <RevealDiv>
          <h2 style={{ fontFamily: "'Fraunces',serif", fontSize: 'clamp(26px,3.6vw,38px)', maxWidth: 640, margin: '12px auto 16px', lineHeight: 1.15 }}>Start noticing what you already sense.</h2>
        </RevealDiv>
        <RevealDiv>
          <p style={{ color: 'var(--ink-soft)', fontSize: 15, maxWidth: 480, margin: '0 auto', lineHeight: 1.6 }}>Free to start. No pressure, no verdicts — just a clearer record of what's actually happening.</p>
        </RevealDiv>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/app')} style={{ padding: '11px 18px', borderRadius: 9, border: '1px solid transparent', background: 'var(--teal)', color: '#fff', fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'none' }}>Start free</button>
          <a href="#" style={{ padding: '11px 18px', borderRadius: 9, border: '1px solid var(--border)', background: 'transparent', color: 'var(--ink)', fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'none' }}>Read the framework</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 0 30px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 9, fontFamily: "'Fraunces',serif", fontWeight: 600, fontSize: 15, textDecoration: 'none', color: 'var(--ink)' }}>
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
              <polygon points="11,2 19,8 16,18 6,18 3,8" stroke="#3F6E64" strokeWidth="1.6" fill="#DCE8E4"/>
            </svg>
            Red Flag Radar
          </a>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            <a href="#method" style={{ fontSize: 13, color: 'var(--ink-soft)', textDecoration: 'none' }}>How it works</a>
            <a href="#pricing" style={{ fontSize: 13, color: 'var(--ink-soft)', textDecoration: 'none' }}>Pricing</a>
            <a href="/privacy-policy" style={{ fontSize: 13, color: 'var(--ink-soft)', textDecoration: 'none' }}>Privacy Policy</a>
            <a href="/terms-of-service" style={{ fontSize: 13, color: 'var(--ink-soft)', textDecoration: 'none' }}>Terms of Service</a>
            <a href="mailto:support@redflagradar.app" style={{ fontSize: 13, color: 'var(--ink-soft)', textDecoration: 'none' }}>Contact</a>
          </div>
        </div>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
          <p style={{ fontSize: 12, color: 'var(--ink-faint)', marginTop: 18, lineHeight: 1.6, maxWidth: 640 }}>
            Red Flag Radar is a private, self-reflection tool — not a diagnostic, medical, or emergency service, and not a substitute for professional support. Must be 18+ to use. If you're in immediate danger, contact emergency services directly.
          </p>
        </div>
      </footer>
    </div>
  );
}

const STEPS = [
  { num: 'STEP 1 — NOTICE', title: 'What actually happened', desc: "Strip it down to plain facts — not your interpretation, not their explanation. What would a stranger watching report?", script: '"They raised their voice when I brought up the schedule."' },
  { num: 'STEP 2 — NAME', title: 'Does this match a pattern?', desc: "A tentative match is enough. Red Flag Radar's tactic library — and optional AI suggestion — helps you check.", script: '"This might be goalpost-moving."' },
  { num: 'STEP 3 — CHOOSE', title: 'Your deliberate next move', desc: "Not your automatic one. Use a boundary script, ask a question, or simply log it and keep watching.", script: '"You asked for X, and I did X."' },
];

const FEATURES = [
  { icon: '📡', iconBg: 'var(--brick-soft)', title: 'Pattern Radar', desc: "A living shape per person, built from your own entries. Grows with repetition — never with a single moment." },
  { icon: '📖', iconBg: 'var(--teal-soft)', title: 'The Tactic Library', desc: "Seven common patterns, plain-language tells, and word-for-word boundary scripts for each.", tags: ['Gaslighting', 'Guilt-trip', '+5 more'] },
  { icon: '💚', iconBg: 'var(--sage-soft)', title: 'Green flags too', desc: "Track what felt safe and good, not only what didn't — so the record stays honest, not just vigilant." },
  { icon: '📊', iconBg: 'var(--brick-soft)', title: 'Monthly Pattern Review', desc: "An honest, automatic summary: what repeated, what changed, and how it's actually been resolved." },
  { icon: '🛡️', iconBg: 'var(--teal-soft)', title: 'Calibration check-ins', desc: "Gentle prompts that ask whether you're seeing a real pattern — or re-litigating one moment. Never a gate." },
  { icon: '📄', iconBg: 'var(--sage-soft)', title: 'Export for a therapist', desc: "A clean, private timeline PDF — for a session, a record, or just your own offline copy." },
];

const PRIVACY_ITEMS = [
  { title: 'No screenshot scanning', desc: "We never read another person's actual messages — only what you choose to write." },
  { title: 'No partner comparison or scoring', desc: "People aren't ranked, rated, or gamified against each other here." },
  { title: 'Never sold, never shared', desc: "Your entries aren't used for advertising or sold to any third party, ever." },
  { title: 'Not diagnostic', desc: "AI suggestions describe a resemblance to a pattern — never a verdict about a real person." },
];

const PLANS = [
  { name: 'Free', desc: 'The core method, always available', price: '$0', per: '', features: ['Track up to 2 people', 'Manual entry logging', 'Full tactic library & scripts', 'Pattern Radar & timeline'], cta: 'Start free', featured: false },
  { name: 'Premium', desc: 'For when you need the full picture', price: '$9', per: '/ month', features: ['Unlimited people & entries', 'AI pattern suggestions', 'Monthly Pattern Review', 'PDF export', 'Voice-to-text logging'], cta: 'Get it Now', featured: true, badge: 'Most chosen' },
  { name: 'Book + Premium', desc: 'The full framework, cover to cover', price: '$24', per: 'one-time + trial', features: ['"Red Flag Radar" ebook', '3 months of Premium included', 'Printable journal & cheat sheet'], cta: 'Get the bundle', featured: false },
];

const FAQS = [
  { q: 'Is this a diagnostic tool?', a: "No. Red Flag Radar helps you notice and track patterns in your own experience — it never labels a real person or makes a clinical claim. One moment is never proof; the tool is built around patterns over time, and it says so." },
  { q: 'Who can see what I log?', a: "Only you. Entries are private to your account — never visible to anyone else, including the person you're writing about, and never sold or shared." },
  { q: 'What does the AI actually see?', a: "Only the single entry you ask it about, sent to generate a pattern suggestion — never your full journal, and never used to train any model." },
  { q: "What if I'm worried about my safety?", a: "This app is built for everyday relationship patterns, not emergencies. If your entries suggest a safety concern, we'll gently surface information about support resources — but if you're in immediate danger, please contact emergency services or a domestic violence hotline directly." },
];
