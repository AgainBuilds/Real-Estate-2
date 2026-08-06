import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Home, Instagram, Facebook, Globe, MessageCircle, Sparkles, ArrowRight,
  MapPin, DollarSign, Bed, Zap, CheckCircle2, Link2, Users, Clock, TrendingUp,
} from 'lucide-react';

/* ---------- Design tokens (extends the dashboard's palette — one brand) ---------- */
const C = {
  ink: '#13221F',
  inkSoft: '#57655F',
  inkFaint: '#8B978F',
  base: '#0E3B37',
  baseDeep: '#081F1C',
  baseLight: '#1C5850',
  accent: '#C6963C',
  accentBright: '#E4BB6E',
  accentSoft: '#F1E1BC',
  paper: '#F6F6F2',
  paperDeep: '#ECEDE7',
  white: '#FFFFFF',
  border: '#DDDED2',
  borderOnDark: 'rgba(255,255,255,0.14)',
  whatsapp: '#25D366',
  instagram: '#C13584',
  facebook: '#1877F2',
};

/* =====================================================================
   Animation primitives — JS state + inline-style transitions only.
   No injected <style>/@keyframes block: proven unreliable in this
   environment while building the dashboard, so not repeating it here.
   ===================================================================== */

function FadeUp({ children, delay, className, style, as }) {
  const Tag = as || 'div';
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), delay || 0);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <Tag
      className={className}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}
    >
      {children}
    </Tag>
  );
}

function useInView(threshold) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return undefined; }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);
        }
      },
      { threshold: threshold || 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, className, style, delay, as }) {
  const Tag = as || 'div';
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(26px)',
        transition: `opacity 0.7s ease ${delay || 0}ms, transform 0.7s ease ${delay || 0}ms`,
      }}
    >
      {children}
    </Tag>
  );
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = null;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setY(window.scrollY || 0);
        raf = null;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return y;
}

function usePulse(active, everyMs) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) { setOn(false); return undefined; }
    const id = setInterval(() => setOn((v) => !v), everyMs || 900);
    return () => clearInterval(id);
  }, [active, everyMs]);
  return on;
}

/* Steps through a fixed array on one interval — avoids nested timeout bugs. */
function useCycle(steps, stepMs) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % steps.length), stepMs || 900);
    return () => clearInterval(id);
  }, [steps.length, stepMs]);
  return steps[i];
}

function StaggerWords({ text, baseDelay, gap, style }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <FadeUp
          key={i}
          delay={(baseDelay || 0) + i * (gap || 70)}
          style={{ display: 'inline-block', marginRight: '0.28em', ...style }}
        >
          {w}
        </FadeUp>
      ))}
    </>
  );
}

/* ---------- Shared bits ---------- */
function ChannelChip({ Icon, label, color }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium px-2.5 py-1"
      style={{ backgroundColor: `${color}1A`, border: `1px solid ${color}55`, color }}
    >
      <Icon size={12} strokeWidth={2.5} />
      {label}
    </span>
  );
}

function PrimaryButton({ children, onClick, className }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 ${className || ''}`}
      style={{ backgroundColor: C.accent, color: C.baseDeep }}
    >
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick, className }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all duration-200 hover:bg-white/10 active:scale-95 ${className || ''}`}
      style={{ backgroundColor: 'transparent', border: `1px solid ${C.borderOnDark}`, color: C.white }}
    >
      {children}
    </button>
  );
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Nav ---------- */
function Nav() {
  const scrollY = useScrollY();
  const solid = scrollY > (typeof window !== 'undefined' ? window.innerHeight * 0.7 : 500);
  return (
    <div
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
      style={{
        backgroundColor: solid ? 'rgba(8,31,28,0.85)' : 'transparent',
        backdropFilter: solid ? 'blur(10px)' : 'none',
        borderBottom: solid ? `1px solid ${C.borderOnDark}` : '1px solid transparent',
      }}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-5 md:px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: C.accent }}>
            <Home size={14} color={C.baseDeep} />
          </div>
          <span className="font-semibold text-sm" style={{ color: C.white, fontFamily: 'Space Grotesk, sans-serif' }}>
            PropertyFlow
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/app"
            className="text-xs font-medium transition-opacity duration-200 hover:opacity-80 active:opacity-60"
            style={{ color: 'rgba(255,255,255,0.8)' }}
          >
            View live demo
          </Link>
          <SecondaryButton onClick={() => scrollToId('cta')} className="px-4 py-2 text-xs">
            Talk to us
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}

/* ---------- Hero demo — the signature "chaos becomes structure" moment ---------- */
function HeroDemoCard() {
  // 0/1: message visible · 2: AI reading · 3/4/5/6: lead card resolved
  const phase = useCycle([0, 0, 1, 2, 2, 2, 2], 900);
  const sparkle = usePulse(phase === 1, 350);

  return (
    <div
      className="rounded-2xl p-5 w-full max-w-sm"
      style={{ backgroundColor: C.white, boxShadow: '0 30px 60px -20px rgba(0,0,0,0.45)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold" style={{ color: C.inkSoft, fontFamily: 'IBM Plex Mono, monospace' }}>
          Instagram DM
        </span>
        <ChannelChip Icon={Instagram} label="Instagram" color={C.instagram} />
      </div>

      <div
        className="rounded-xl px-3 py-2.5 text-sm mb-3"
        style={{ backgroundColor: C.paper, color: C.ink, opacity: phase <= 1 ? 1 : 0.5, transition: 'opacity 0.4s ease' }}
      >
        "Hi, I need a 3 bedroom apartment in Lekki, budget is around 40 million."
      </div>

      <div
        className="flex items-center gap-2 rounded-xl px-3 py-2 mb-3"
        style={{
          backgroundColor: C.accentSoft,
          opacity: phase === 1 ? 1 : 0,
          maxHeight: phase === 1 ? '40px' : '0px',
          overflow: 'hidden',
          transition: 'opacity 0.3s ease, max-height 0.3s ease',
        }}
      >
        <Sparkles size={14} color={C.accent} style={{ transform: sparkle ? 'scale(1.2)' : 'scale(1)', transition: 'transform 0.35s ease' }} />
        <span className="text-xs font-medium" style={{ color: C.ink }}>Reading message…</span>
      </div>

      <div
        style={{
          maxHeight: phase >= 2 ? '220px' : '0px',
          opacity: phase >= 2 ? 1 : 0,
          overflow: 'hidden',
          transition: 'max-height 0.5s ease, opacity 0.5s ease 0.1s',
        }}
      >
        <div className="rounded-xl p-3 space-y-2" style={{ backgroundColor: C.paper }}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold" style={{ color: C.ink }}>New qualified lead</span>
            <span
              className="text-xs font-semibold rounded-full px-2 py-0.5"
              style={{ backgroundColor: `${C.baseLight}1A`, color: C.base, fontFamily: 'IBM Plex Mono, monospace' }}
            >
              87
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-1" style={{ backgroundColor: C.white, color: C.inkSoft }}>
              <Bed size={11} /> 3 bed
            </span>
            <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-1" style={{ backgroundColor: C.white, color: C.inkSoft }}>
              <MapPin size={11} /> Lekki
            </span>
            <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-1" style={{ backgroundColor: C.white, color: C.inkSoft }}>
              <DollarSign size={11} /> ₦40M
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: C.base }}>
            <Zap size={11} /> High priority · Buying
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sections ---------- */
function Hero() {
  const scrollY = useScrollY();
  return (
    <section
      className="relative overflow-hidden flex items-center"
      style={{ backgroundColor: C.baseDeep, minHeight: '100vh', paddingTop: '6rem', paddingBottom: '4rem' }}
    >
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: '560px', height: '560px', top: '-120px', left: '-160px',
          background: `radial-gradient(circle, ${C.accent}33, transparent 70%)`,
          transform: `translateY(${scrollY * 0.12}px)`,
        }}
      />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: '480px', height: '480px', bottom: '-160px', right: '-120px',
          background: `radial-gradient(circle, ${C.baseLight}55, transparent 70%)`,
          transform: `translateY(${scrollY * -0.08}px)`,
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 md:px-8 w-full grid md:grid-cols-2 gap-12 items-center">
        <div>
          <FadeUp delay={0} className="flex flex-wrap gap-2 mb-6">
            <ChannelChip Icon={Instagram} label="Instagram" color={C.instagram} />
            <ChannelChip Icon={MessageCircle} label="WhatsApp" color={C.whatsapp} />
            <ChannelChip Icon={Facebook} label="Facebook" color={C.facebook} />
            <ChannelChip Icon={Globe} label="Website" color={C.accentBright} />
          </FadeUp>

          <h1
            className="text-4xl md:text-6xl leading-tight mb-5"
            style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.white }}
          >
            <StaggerWords text="Turn every DM into a deal." baseDelay={120} gap={70} />
          </h1>

          <FadeUp delay={620} className="text-base md:text-lg mb-8 max-w-md" style={{ color: 'rgba(255,255,255,0.75)' }}>
            PropertyFlow watches Instagram, WhatsApp, Facebook and your website —
            captures every inquiry, scores the serious buyers, and hands your team
            a pipeline that runs itself.
          </FadeUp>

          <FadeUp delay={760} className="flex flex-wrap gap-3">
            <PrimaryButton onClick={() => scrollToId('cta')}>
              Talk to us <ArrowRight size={16} />
            </PrimaryButton>
            <SecondaryButton onClick={() => scrollToId('how')}>See how it works</SecondaryButton>
          </FadeUp>
        </div>

        <FadeUp delay={500} className="flex justify-center md:justify-end">
          <HeroDemoCard />
        </FadeUp>
      </div>
    </section>
  );
}

function Problem() {
  const channels = [
    { Icon: Instagram, color: C.instagram, label: 'Instagram DMs' },
    { Icon: MessageCircle, color: C.whatsapp, label: 'WhatsApp' },
    { Icon: Facebook, color: C.facebook, label: 'Facebook' },
    { Icon: Globe, color: C.accent, label: 'Website form' },
  ];
  return (
    <section style={{ backgroundColor: C.paper }} className="py-20 md:py-28">
      <div className="max-w-4xl mx-auto px-5 md:px-8 text-center">
        <Reveal>
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.accent, fontFamily: 'IBM Plex Mono, monospace' }}>
            The problem
          </span>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="text-3xl md:text-4xl mt-3 mb-5" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>
            Your next client already messaged you.
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: C.inkSoft }}>
            It's just buried in four different inboxes, and it's easy to miss until
            they've already messaged the next agency instead.
          </p>
        </Reveal>

        <Reveal delay={260} className="flex flex-wrap justify-center gap-4 mt-12">
          {channels.map((c) => (
            <div
              key={c.label}
              className="flex flex-col items-center gap-2 rounded-2xl px-6 py-5 transition-transform duration-300 hover:-translate-y-1"
              style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${c.color}1A`, color: c.color }}>
                <c.Icon size={18} />
              </div>
              <span className="text-xs font-medium" style={{ color: C.inkSoft }}>{c.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: '01', title: 'Connect', body: 'We link your Instagram, WhatsApp, Facebook and website ourselves — nothing for you to configure.', Icon: Link2 },
    { n: '02', title: 'Capture', body: 'Every inquiry lands in one dashboard the moment it arrives, no matter which channel it came from.', Icon: Users },
    { n: '03', title: 'Qualify', body: "AI reads each message, scores the lead 0–100, and summarizes what they actually want.", Icon: Sparkles },
    { n: '04', title: 'Close', body: 'Your team works a real pipeline — New to Closed — instead of scrolling through four apps.', Icon: CheckCircle2 },
  ];
  return (
    <section id="how" style={{ backgroundColor: C.base }} className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <Reveal className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.white }}>
            From DM to closed deal, automatically.
          </h2>
          <p className="text-base md:text-lg" style={{ color: 'rgba(255,255,255,0.7)' }}>
            Four steps. You only ever touch the last one.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 110}>
              <div
                className="rounded-2xl p-5 h-full transition-transform duration-300 hover:-translate-y-1"
                style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: `1px solid ${C.borderOnDark}` }}
              >
                <span className="text-xs font-semibold" style={{ color: C.accentBright, fontFamily: 'IBM Plex Mono, monospace' }}>
                  {s.n}
                </span>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center my-3" style={{ backgroundColor: `${C.accent}22`, color: C.accentBright }}>
                  <s.Icon size={18} />
                </div>
                <h3 className="text-base font-semibold mb-1.5" style={{ color: C.white }}>{s.title}</h3>
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    {
      big: true, title: 'AI lead scoring, on every message', Icon: Sparkles,
      body: 'Property type, location, budget, and buying intent — extracted the moment a message arrives, then scored 0–100 so your best leads never sit in a queue behind casual browsers.',
    },
    { title: 'One inbox, four channels', Icon: Link2, body: 'Instagram, WhatsApp, Facebook and your website all land in the same place.' },
    { title: 'Conversation summaries', Icon: MessageCircle, body: 'Read a two-line AI summary instead of scrolling a whole chat history.' },
    { title: 'Visual pipeline', Icon: TrendingUp, body: 'New → Contacted → Qualified → Inspection → Negotiation → Closed.' },
    { title: 'Real-time alerts', Icon: Clock, body: 'Know the second a serious buyer messages in — day or night.' },
  ];
  return (
    <section style={{ backgroundColor: C.paper }} className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <Reveal className="max-w-2xl mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.accent, fontFamily: 'IBM Plex Mono, monospace' }}>
            The dashboard
          </span>
          <h2 className="text-3xl md:text-4xl mt-3" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>
            Everything your team needs, one screen.
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-5">
          {items.map((f, i) => (
            <Reveal
              key={f.title}
              delay={i * 90}
              className={f.big ? 'md:col-span-2 md:row-span-2' : ''}
            >
              <div
                className="rounded-2xl p-6 h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${C.accent}1A`, color: C.accent }}>
                  <f.Icon size={f.big ? 22 : 18} />
                </div>
                <h3 className={f.big ? 'text-xl font-semibold mb-2' : 'text-base font-semibold mb-1.5'} style={{ color: C.ink }}>
                  {f.title}
                </h3>
                <p className={f.big ? 'text-base' : 'text-sm'} style={{ color: C.inkSoft }}>{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProofStats() {
  const stats = [
    { value: '4', label: 'channels, 1 dashboard' },
    { value: '0–100', label: 'AI score on every lead' },
    { value: '24/7', label: 'capture, even while you sleep' },
    { value: 'Minutes', label: 'from inquiry to qualified reply' },
  ];
  return (
    <section style={{ backgroundColor: C.baseDeep }} className="py-16 md:py-20">
      <div className="max-w-5xl mx-auto px-5 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 90} className="text-center">
            <div className="text-3xl md:text-4xl mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.accentBright }}>
              {s.value}
            </div>
            <div className="text-xs md:text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section id="cta" style={{ backgroundColor: C.base }} className="py-24 md:py-32">
      <div className="max-w-2xl mx-auto px-5 md:px-8 text-center">
        <Reveal>
          <h2 className="text-3xl md:text-5xl mb-5" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.white }}>
            Let's get your team set up.
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="text-base md:text-lg mb-9" style={{ color: 'rgba(255,255,255,0.75)' }}>
            We connect your accounts and configure everything ourselves —
            you just start closing.
          </p>
        </Reveal>
        <Reveal delay={200} className="flex flex-wrap justify-center gap-3">
          <PrimaryButton onClick={() => { window.location.href = 'mailto:hello@propertyflow.ai'; }}>
            Talk to us <ArrowRight size={16} />
          </PrimaryButton>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer style={{ backgroundColor: C.baseDeep, borderTop: `1px solid ${C.borderOnDark}` }} className="py-8">
      <div className="max-w-6xl mx-auto px-5 md:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ backgroundColor: C.accent }}>
            <Home size={12} color={C.baseDeep} />
          </div>
          <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.85)', fontFamily: 'Space Grotesk, sans-serif' }}>
            PropertyFlow
          </span>
        </div>
        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
          © {new Date().getFullYear()} PropertyFlow AI · Lagos, Nigeria
        </span>
      </div>
    </footer>
  );
}

/* ---------- Page ---------- */
export default function LandingPage() {
  return (
    <div style={{ backgroundColor: C.paper, fontFamily: 'IBM Plex Sans, sans-serif' }}>
      <Nav />
      <Hero />
      <Problem />
      <HowItWorks />
      <Features />
      <ProofStats />
      <FinalCTA />
      <Footer />
    </div>
  );
}
