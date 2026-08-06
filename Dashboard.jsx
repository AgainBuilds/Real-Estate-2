import React, { useState, useEffect } from 'react';
import {
  Home, Users, Kanban, MessageCircle, Plug, Instagram, Facebook, Globe,
  Send, Sparkles, CheckCircle2, Clock, MapPin, DollarSign, Bell,
  ChevronRight, ChevronDown, Search, Building2, Zap, Bed, ArrowRight, Filter,
} from 'lucide-react';

/* ---------- Design tokens ---------- */
const C = {
  ink: '#13221F',
  inkSoft: '#57655F',
  base: '#0E3B37',
  baseLight: '#1C5850',
  accent: '#C6963C',
  accentSoft: '#F1E1BC',
  paper: '#F6F6F2',
  paperDeep: '#ECEDE7',
  white: '#FFFFFF',
  border: '#DDDED2',
  whatsapp: '#25D366',
  instagram: '#C13584',
  facebook: '#1877F2',
  website: '#9C7A34',
  scoreHigh: '#2E8B57',
  scoreMed: '#C6963C',
  scoreLow: '#A8493D',
};

/* =====================================================================
   Animation primitives — all JS-state + inline-style transitions.
   No @keyframes, no injected <style> block, no CSS-in-JS dependency.
   Everything here animates purely through React state changes driving
   the `style` attribute, which is the most portable mechanism there is.
   ===================================================================== */

function FadeUp({ children, delay, className, style }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), delay || 0);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.45s ease, transform 0.45s ease',
      }}
    >
      {children}
    </div>
  );
}

function PopIn({ children, delay }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), delay || 10);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <span
      style={{
        display: 'inline-flex',
        transform: shown ? 'scale(1)' : 'scale(0.4)',
        opacity: shown ? 1 : 0,
        transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease',
      }}
    >
      {children}
    </span>
  );
}

function FadeOut({ color }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGone(true), 20);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ backgroundColor: color, opacity: gone ? 0 : 0.18, transition: 'opacity 1s ease' }}
    />
  );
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

function useBounce(active, phaseDelay) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active) { setOn(false); return undefined; }
    let interval;
    const start = setTimeout(() => {
      setOn(true);
      interval = setInterval(() => setOn((v) => !v), 380);
    }, phaseDelay || 0);
    return () => { clearTimeout(start); if (interval) clearInterval(interval); };
  }, [active, phaseDelay]);
  return on;
}

function useCountUp(target, duration) {
  const d = duration || 900;
  const [value, setValue] = useState(0);
  useEffect(() => {
    let startTs = null;
    let raf;
    function step(ts) {
      if (startTs === null) startTs = ts;
      const progress = Math.min((ts - startTs) / d, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, d]);
  return value;
}

/* ---------- Mock data ---------- */
const STAGES = ['New', 'Contacted', 'Qualified', 'Inspection', 'Negotiation', 'Closed'];

const SOURCE_META = {
  WhatsApp: { color: C.whatsapp, Icon: MessageCircle },
  Instagram: { color: C.instagram, Icon: Instagram },
  Facebook: { color: C.facebook, Icon: Facebook },
  Website: { color: C.website, Icon: Globe },
};

const INITIAL_LEADS = [
  {
    id: 1, name: 'John Adeyemi', phone: '+234 803 555 0142', source: 'WhatsApp',
    property: 'Apartment', bedrooms: 3, location: 'Lekki', budget: 40000000,
    intent: 'Buying', status: 'Negotiation', score: 87, isNewToday: false, followUpDue: true,
    thread: [
      { sender: 'customer', text: 'Good afternoon, I need a 3 bedroom apartment in Lekki around 40 million.' },
      { sender: 'agent', text: 'Good afternoon John! We have a lovely 3-bed at Chevron Drive, Lekki. Would you like photos?' },
      { sender: 'customer', text: 'Yes please, and can we do an inspection this weekend?' },
    ],
  },
  {
    id: 2, name: 'Michael Okafor', phone: '+234 706 222 8890', source: 'Facebook',
    property: 'Duplex', bedrooms: 5, location: 'Wuse', budget: 85000000,
    intent: 'Buying', status: 'Qualified', score: 74, isNewToday: false, followUpDue: true,
    thread: [
      { sender: 'customer', text: 'Hi, saw your post about the duplex in Wuse. Still available?' },
      { sender: 'agent', text: "Yes it is! 5 bedrooms, newly built. What's your budget range?" },
      { sender: 'customer', text: 'Around 85 million, depending on the finishing.' },
    ],
  },
  {
    id: 3, name: 'Fatima Bello', phone: '+234 815 340 7712', source: 'Instagram',
    property: 'Flat', bedrooms: 2, location: 'Ikoyi', budget: 25000000,
    intent: 'Renting', status: 'Contacted', score: 65, isNewToday: false, followUpDue: false,
    thread: [
      { sender: 'customer', text: 'Is the 2 bedroom flat in Ikoyi still up? I want to rent, not buy.' },
      { sender: 'agent', text: 'Yes! Annual rent is 25 million. Should I send the floor plan?' },
    ],
  },
  {
    id: 4, name: 'Chidinma Eze', phone: '+234 802 119 4456', source: 'Website',
    property: 'Land', bedrooms: null, location: 'Ajah', budget: null,
    intent: 'Buying', status: 'New', score: 45, isNewToday: true, followUpDue: false,
    thread: [
      { sender: 'customer', text: 'How much per plot for the land in Ajah?' },
    ],
  },
  {
    id: 5, name: 'Emeka Nwosu', phone: '+234 810 774 2201', source: 'WhatsApp',
    property: 'Apartment', bedrooms: 3, location: 'Victoria Island', budget: 95000000,
    intent: 'Buying', status: 'Inspection', score: 91, isNewToday: false, followUpDue: true,
    thread: [
      { sender: 'customer', text: 'We inspected the VI apartment yesterday, my wife loves it.' },
      { sender: 'agent', text: 'That is wonderful to hear! Should we proceed to paperwork?' },
      { sender: 'customer', text: "Yes, let's move forward this week." },
    ],
  },
  {
    id: 6, name: 'Blessing Udo', phone: '+234 909 442 1187', source: 'Instagram',
    property: 'Studio', bedrooms: null, location: 'Yaba', budget: null,
    intent: 'Renting', status: 'New', score: 38, isNewToday: true, followUpDue: false,
    thread: [
      { sender: 'customer', text: 'Hello, do you have any studio apartments around Yaba?' },
    ],
  },
  {
    id: 7, name: 'Tunde Bakare', phone: '+234 703 887 5521', source: 'Facebook',
    property: 'Bungalow', bedrooms: null, location: 'Ikeja', budget: 60000000,
    intent: 'Buying', status: 'Contacted', score: 58, isNewToday: false, followUpDue: false,
    thread: [
      { sender: 'customer', text: 'Good day, the bungalow in Ikeja, is the price negotiable?' },
      { sender: 'agent', text: 'Hi Tunde, there is a little room to negotiate. What figure did you have in mind?' },
    ],
  },
  {
    id: 8, name: 'Amaka Chukwu', phone: '+234 812 990 3345', source: 'WhatsApp',
    property: 'Penthouse', bedrooms: 4, location: 'Victoria Island', budget: 120000000,
    intent: 'Buying', status: 'Closed', score: 95, isNewToday: false, followUpDue: false,
    thread: [
      { sender: 'customer', text: "We're ready to sign. Please send the account details." },
      { sender: 'agent', text: 'Sending now, congratulations on your new home!' },
    ],
  },
  {
    id: 9, name: 'Segun Adebayo', phone: '+234 701 663 9982', source: 'Website',
    property: 'Office', bedrooms: null, location: 'Lagos', budget: null,
    intent: 'Buying', status: 'New', score: 30, isNewToday: true, followUpDue: false,
    thread: [
      { sender: 'customer', text: 'Do you have office spaces available on the mainland?' },
    ],
  },
];

/* ---------- Mock "AI" extraction engine — runs entirely in the browser, no live API call ---------- */
const LOCATIONS = ['victoria island', 'lekki', 'ikoyi', 'ajah', 'yaba', 'ikeja', 'surulere',
  'magodo', 'gbagada', 'wuse', 'maitama', 'garki', 'asokoro', 'apapa', 'festac', 'ikorodu', 'abuja', 'lagos'];
const PROPERTY_TYPES = ['apartment', 'flat', 'duplex', 'bungalow', 'mansion', 'land', 'plot',
  'office', 'shop', 'terrace', 'penthouse', 'studio', 'house'];

function titleCase(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatNaira(n) {
  if (!n && n !== 0) return null;
  if (n >= 1000000) {
    const m = n / 1000000;
    return `\u20a6${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`;
  }
  if (n >= 1000) return `\u20a6${Math.round(n / 1000)}K`;
  return `\u20a6${n}`;
}

function extractLeadInfo(rawText) {
  const t = (rawText || '').toLowerCase();

  let location = null;
  for (const loc of LOCATIONS) {
    if (t.includes(loc)) { location = titleCase(loc); break; }
  }

  let property = null;
  for (const p of PROPERTY_TYPES) {
    if (t.includes(p)) { property = titleCase(p); break; }
  }

  let bedrooms = null;
  const bedMatch = t.match(/(\d+)\s*[- ]?\s*(bedroom|bed|br)\b/);
  if (bedMatch) bedrooms = parseInt(bedMatch[1], 10);

  let budget = null;
  const budgetMatch = t.match(/(\d+(?:\.\d+)?)\s*(million|m\b|k\b)/);
  if (budgetMatch) {
    const num = parseFloat(budgetMatch[1]);
    budget = budgetMatch[2] === 'k' ? num * 1000 : num * 1000000;
  } else {
    const rawNumMatch = t.match(/\d{1,3}(?:,\d{3})+/);
    if (rawNumMatch) budget = parseInt(rawNumMatch[0].replace(/,/g, ''), 10);
  }

  let intent = 'Unclear';
  if (/\b(rent|renting|lease|leasing)\b/.test(t)) intent = 'Renting';
  else if (/\b(buy|buying|purchase|own)\b/.test(t)) intent = 'Buying';

  const urgent = /\b(urgent|asap|today|this week|inspection|now)\b/.test(t);

  let score = 20;
  if (location) score += 20;
  if (property) score += 15;
  if (bedrooms) score += 10;
  if (budget) score += 20;
  if (intent !== 'Unclear') score += 10;
  if (urgent) score += 8;
  score = Math.min(score, 98);

  let priority = 'Low';
  if (score >= 75) priority = 'High';
  else if (score >= 50) priority = 'Medium';

  return { location, property, bedrooms, budget, intent, urgent, score, priority };
}

function buildSuggestedReply(lead, extraction) {
  const firstName = lead.name.split(' ')[0];
  let line = `Hi ${firstName}, thanks for reaching out! `;
  if (extraction.property || extraction.location) {
    line += 'We do have';
    if (extraction.bedrooms) line += ` a ${extraction.bedrooms}-bedroom`;
    else line += ' a';
    line += ` ${extraction.property ? extraction.property.toLowerCase() : 'property'}`;
    if (extraction.location) line += ` in ${extraction.location}`;
    if (extraction.budget) line += `, around ${formatNaira(extraction.budget)}`;
    line += '. ';
  } else {
    line += "Could you share the location and budget you're working with so I can pull the best options? ";
  }
  line += 'Would you like to schedule an inspection this week?';
  return line;
}

/* ---------- Small UI atoms ---------- */
function ScoreBadge({ score, pulse }) {
  const color = score >= 75 ? C.scoreHigh : score >= 50 ? C.scoreMed : C.scoreLow;
  const on = usePulse(!!pulse, 900);
  return (
    <span
      className="inline-flex items-center justify-center rounded-full text-xs font-semibold px-2 py-1"
      style={{
        backgroundColor: `${color}1A`,
        color,
        fontFamily: 'IBM Plex Mono, monospace',
        boxShadow: pulse ? (on ? `0 0 0 5px ${color}00` : `0 0 0 0px ${color}66`) : 'none',
        transition: 'box-shadow 0.9s ease-in-out',
      }}
    >
      {score}
    </span>
  );
}

function SourceTag({ source }) {
  const meta = SOURCE_META[source] || SOURCE_META.Website;
  const Icon = meta.Icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full text-xs font-medium px-2 py-1"
      style={{ backgroundColor: `${meta.color}1A`, color: meta.color }}
    >
      <Icon size={12} strokeWidth={2.5} />
      {source}
    </span>
  );
}

function StatusPill({ status }) {
  const idx = STAGES.indexOf(status);
  const isClosed = status === 'Closed';
  return (
    <span
      className="inline-flex items-center rounded-full text-xs font-semibold px-2.5 py-1"
      style={{
        backgroundColor: isClosed ? `${C.scoreHigh}1A` : C.paperDeep,
        color: isClosed ? C.scoreHigh : C.inkSoft,
        border: `1px solid ${isClosed ? C.scoreHigh : C.border}`,
      }}
    >
      {idx + 1}. {status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, accent, delay }) {
  const animatedValue = useCountUp(value);
  return (
    <FadeUp
      delay={delay}
      className="rounded-2xl p-4 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-95 cursor-default"
      style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-300 hover:scale-110 hover:rotate-6"
        style={{ backgroundColor: `${accent}1A`, color: accent }}
      >
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div>
        <div className="text-3xl tabular-nums" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>
          {animatedValue}
        </div>
        <div className="text-sm mt-0.5" style={{ color: C.inkSoft }}>{label}</div>
      </div>
    </FadeUp>
  );
}

function Dropdown({ open, onClose, trigger, children, align, width }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => setShown(true), 10);
      return () => clearTimeout(t);
    }
    setShown(false);
    return undefined;
  }, [open]);

  return (
    <div className="relative inline-block">
      {trigger}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={onClose} />
          <div
            className={`absolute z-50 mt-2 ${align === 'right' ? 'right-0' : 'left-0'}`}
            style={{
              backgroundColor: C.white,
              border: `1px solid ${C.border}`,
              borderRadius: '0.75rem',
              boxShadow: '0 16px 32px -12px rgba(19,34,31,0.28)',
              minWidth: width || '10rem',
              overflow: 'hidden',
              opacity: shown ? 1 : 0,
              transform: shown ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(-4px)',
              transformOrigin: 'top',
              transition: 'opacity 0.15s ease, transform 0.15s ease',
            }}
          >
            {children}
          </div>
        </>
      )}
    </div>
  );
}

function DropdownItem({ children, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between text-left px-3 py-2.5 text-sm transition-colors duration-150 hover:bg-gray-50 active:bg-gray-100"
      style={{ backgroundColor: active ? C.accentSoft : 'transparent', color: C.ink }}
    >
      {children}
      {active && <CheckCircle2 size={14} color={C.accent} />}
    </button>
  );
}

function LeadRow({ lead, onSelectLead, index }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <FadeUp
      delay={index * 45}
      className="rounded-2xl overflow-hidden transition-shadow duration-300 hover:shadow-md"
      style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center gap-3 p-4">
        <button onClick={() => onSelectLead(lead)} className="flex items-center gap-3 flex-1 min-w-0 text-left active:opacity-70">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold transition-transform duration-200 hover:scale-110"
            style={{ backgroundColor: C.base, color: C.white, fontFamily: 'Space Grotesk, sans-serif' }}
          >
            {lead.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm" style={{ color: C.ink }}>{lead.name}</span>
              <SourceTag source={lead.source} />
            </div>
            <div className="text-xs mt-1 truncate" style={{ color: C.inkSoft }}>
              {[lead.bedrooms ? `${lead.bedrooms}-bed` : null, lead.property, lead.location].filter(Boolean).join(' \u00b7 ')}
              {lead.budget ? ` \u00b7 ${formatNaira(lead.budget)}` : ''}
            </div>
          </div>
        </button>
        <ScoreBadge score={lead.score} pulse={lead.score >= 75} />
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}
          className="p-1 shrink-0 transition-transform duration-300 active:scale-90"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <ChevronDown size={16} color={C.inkSoft} />
        </button>
      </div>
      <div className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: expanded ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <div className="px-4 pb-4 space-y-2" style={{ borderTop: `1px solid ${C.border}` }}>
            <div className="flex justify-between text-xs pt-3">
              <span style={{ color: C.inkSoft }}>Phone</span>
              <span style={{ color: C.ink, fontFamily: 'IBM Plex Mono, monospace' }}>{lead.phone}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span style={{ color: C.inkSoft }}>Intent</span>
              <span style={{ color: C.ink }}>{lead.intent}</span>
            </div>
            <div className="flex justify-between text-xs items-center">
              <span style={{ color: C.inkSoft }}>Stage</span>
              <StatusPill status={lead.status} />
            </div>
            <button
              onClick={() => onSelectLead(lead)}
              className="w-full mt-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-opacity duration-200 hover:opacity-80 active:opacity-60"
              style={{ backgroundColor: C.paperDeep, color: C.ink }}
            >
              Open conversation <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </FadeUp>
  );
}

/* ---------- Views ---------- */
function OverviewView({ leads, stats, onSelectLead }) {
  const [barsReady, setBarsReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setBarsReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  const sourceCounts = ['WhatsApp', 'Instagram', 'Facebook', 'Website'].map((s) => ({
    source: s,
    count: leads.filter((l) => l.source === s).length,
  }));
  const followUps = leads.filter((l) => l.followUpDue);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>
          Good to see you, Prime Homes Lagos
        </h1>
        <p className="text-sm mt-1" style={{ color: C.inkSoft }}>Here's what's moving across your channels today.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={Users} label="Total leads" value={stats.total} accent={C.base} delay={0} />
        <StatCard icon={Sparkles} label="New today" value={stats.newToday} accent={C.accent} delay={80} />
        <StatCard icon={Clock} label="Follow-ups due" value={stats.followUps} accent={C.scoreLow} delay={160} />
        <StatCard icon={CheckCircle2} label="Closed deals" value={stats.closed} accent={C.scoreHigh} delay={240} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <FadeUp delay={300} className="rounded-2xl p-5" style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}>
          <h2 className="text-sm font-semibold mb-4" style={{ color: C.ink }}>Where leads come from</h2>
          <div className="space-y-3">
            {sourceCounts.map(({ source, count }, i) => {
              const meta = SOURCE_META[source];
              const pct = leads.length ? Math.round((count / leads.length) * 100) : 0;
              return (
                <div key={source}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: C.inkSoft }}>{source}</span>
                    <span style={{ color: C.inkSoft, fontFamily: 'IBM Plex Mono, monospace' }}>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.paperDeep }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: barsReady ? `${pct}%` : '0%',
                        backgroundColor: meta.color,
                        transition: `width 0.8s ease-out ${i * 100}ms`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </FadeUp>

        <FadeUp delay={360} className="rounded-2xl p-5" style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}>
          <h2 className="text-sm font-semibold mb-4" style={{ color: C.ink }}>Needs a follow-up</h2>
          {followUps.length === 0 ? (
            <p className="text-sm" style={{ color: C.inkSoft }}>Nothing pending. You're caught up.</p>
          ) : (
            <div className="space-y-2">
              {followUps.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className="w-full flex items-center justify-between text-left rounded-xl p-2.5 transition-all duration-200 hover:translate-x-1 active:translate-x-0 active:opacity-70"
                  style={{ backgroundColor: C.paper }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium truncate" style={{ color: C.ink }}>{lead.name}</span>
                    <StatusPill status={lead.status} />
                  </div>
                  <ChevronRight size={16} color={C.inkSoft} />
                </button>
              ))}
            </div>
          )}
        </FadeUp>
      </div>
    </div>
  );
}

function LeadsView({ leads, onSelectLead }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [statusOpen, setStatusOpen] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);

  const filtered = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) &&
      (statusFilter === 'All' || l.status === statusFilter) &&
      (sourceFilter === 'All' || l.source === sourceFilter)
  );
  const hasActiveFilters = statusFilter !== 'All' || sourceFilter !== 'All' || query !== '';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>Leads</h1>
        <p className="text-sm mt-1" style={{ color: C.inkSoft }}>{leads.length} people talking to Prime Homes Lagos right now.</p>
      </div>

      <div className="relative">
        <Search size={16} color={C.inkSoft} className="absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search leads by name"
          className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none transition-shadow duration-200 focus:shadow-md"
          style={{ backgroundColor: C.white, border: `1px solid ${C.border}`, color: C.ink }}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Dropdown
          open={statusOpen}
          onClose={() => setStatusOpen(false)}
          width="10rem"
          trigger={
            <button
              onClick={() => setStatusOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95"
              style={{
                backgroundColor: statusFilter !== 'All' ? C.accentSoft : C.white,
                border: `1px solid ${statusFilter !== 'All' ? C.accent : C.border}`,
                color: C.ink,
              }}
            >
              <Filter size={12} />
              Status: {statusFilter}
              <ChevronDown size={12} style={{ transform: statusOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
            </button>
          }
        >
          {['All', ...STAGES].map((s) => (
            <DropdownItem key={s} active={s === statusFilter} onClick={() => { setStatusFilter(s); setStatusOpen(false); }}>
              {s}
            </DropdownItem>
          ))}
        </Dropdown>

        <Dropdown
          open={sourceOpen}
          onClose={() => setSourceOpen(false)}
          width="10rem"
          trigger={
            <button
              onClick={() => setSourceOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95"
              style={{
                backgroundColor: sourceFilter !== 'All' ? C.accentSoft : C.white,
                border: `1px solid ${sourceFilter !== 'All' ? C.accent : C.border}`,
                color: C.ink,
              }}
            >
              Source: {sourceFilter}
              <ChevronDown size={12} style={{ transform: sourceOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
            </button>
          }
        >
          {['All', 'WhatsApp', 'Instagram', 'Facebook', 'Website'].map((s) => (
            <DropdownItem key={s} active={s === sourceFilter} onClick={() => { setSourceFilter(s); setSourceOpen(false); }}>
              {s}
            </DropdownItem>
          ))}
        </Dropdown>

        {hasActiveFilters && (
          <button
            onClick={() => { setQuery(''); setStatusFilter('All'); setSourceFilter('All'); }}
            className="text-xs font-medium underline active:opacity-60"
            style={{ color: C.inkSoft }}
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-sm" style={{ color: C.inkSoft }}>No leads match those filters.</div>
        ) : (
          filtered.map((lead, i) => <LeadRow key={lead.id} lead={lead} onSelectLead={onSelectLead} index={i} />)
        )}
      </div>
    </div>
  );
}

function PipelineCard({ lead, onSetStage, onSelectLead }) {
  const [stageOpen, setStageOpen] = useState(false);
  return (
    <FadeUp
      className="rounded-xl p-3 space-y-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
    >
      <button onClick={() => onSelectLead(lead)} className="w-full text-left space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold truncate" style={{ color: C.ink }}>{lead.name}</span>
          <ScoreBadge score={lead.score} pulse={lead.score >= 75} />
        </div>
        <div className="text-xs" style={{ color: C.inkSoft }}>
          {[lead.bedrooms ? `${lead.bedrooms}-bed` : null, lead.property, lead.location].filter(Boolean).join(' \u00b7 ')}
        </div>
        {lead.budget ? (
          <div className="text-xs" style={{ color: C.accent, fontFamily: 'IBM Plex Mono, monospace' }}>
            {formatNaira(lead.budget)}
          </div>
        ) : null}
      </button>
      <Dropdown
        open={stageOpen}
        onClose={() => setStageOpen(false)}
        width="10rem"
        trigger={
          <button
            onClick={() => setStageOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-1 text-xs font-medium rounded-lg px-2 py-1.5 transition-colors duration-200 active:scale-95"
            style={{ backgroundColor: C.paperDeep, color: C.inkSoft }}
          >
            Move stage
            <ChevronDown size={12} style={{ transform: stageOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          </button>
        }
      >
        {STAGES.map((s) => (
          <DropdownItem key={s} active={s === lead.status} onClick={() => { onSetStage(lead.id, s); setStageOpen(false); }}>
            {s}
          </DropdownItem>
        ))}
      </Dropdown>
    </FadeUp>
  );
}

function PipelineView({ leads, onSetStage, onSelectLead }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>Pipeline</h1>
        <p className="text-sm mt-1" style={{ color: C.inkSoft }}>Tap "Move stage" on any card to jump it anywhere in the funnel.</p>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {STAGES.map((stage, i) => {
          const stageLeads = leads.filter((l) => l.status === stage);
          return (
            <div key={stage} className="shrink-0 w-64 rounded-2xl p-3" style={{ backgroundColor: C.paperDeep }}>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.inkSoft }}>
                  {i + 1}. {stage}
                </span>
                <PopIn key={stageLeads.length}>
                  <span
                    className="text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center"
                    style={{ backgroundColor: C.white, color: C.ink }}
                  >
                    {stageLeads.length}
                  </span>
                </PopIn>
              </div>
              <div className="space-y-2">
                {stageLeads.map((lead) => (
                  <PipelineCard key={lead.id} lead={lead} onSetStage={onSetStage} onSelectLead={onSelectLead} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExtractionField({ icon: Icon, label, value, index }) {
  if (!value) return null;
  return (
    <FadeUp delay={index * 90} className="flex items-center gap-2.5 rounded-xl px-3 py-2" style={{ backgroundColor: C.paper }}>
      <Icon size={14} color={C.accent} />
      <span className="text-xs" style={{ color: C.inkSoft }}>{label}</span>
      <span className="ml-auto text-sm font-medium" style={{ color: C.ink }}>{value}</span>
    </FadeUp>
  );
}

function LoadingDots() {
  // Hooks must be called at the top level, never inside .map() — so each
  // dot gets its own explicit call here rather than looping useBounce().
  const dots = [useBounce(true, 0), useBounce(true, 130), useBounce(true, 260)];
  return (
    <span className="flex items-center gap-1">
      Reading message
      <span className="flex gap-0.5 ml-1">
        {dots.map((on, i) => (
          <span
            key={i}
            className="w-1 h-1 rounded-full"
            style={{ backgroundColor: C.white, transform: on ? 'translateY(-3px)' : 'translateY(0)', opacity: on ? 1 : 0.5, transition: 'transform 0.3s ease, opacity 0.3s ease' }}
          />
        ))}
      </span>
    </span>
  );
}

function ConversationsView({
  leads, selectedLead, onSelectLead, draftMessage, setDraftMessage,
  onExtract, extracting, extraction, suggestedReply, setSuggestedReply, onSend, replySent,
}) {
  const sparklePulse = usePulse(extracting, 600);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>Conversations</h1>
        <p className="text-sm mt-1" style={{ color: C.inkSoft }}>Pick a lead, then let the AI assistant read their message.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {leads.map((lead) => (
          <button
            key={lead.id}
            onClick={() => onSelectLead(lead)}
            className="shrink-0 flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1.5 text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              backgroundColor: selectedLead.id === lead.id ? C.base : C.white,
              color: selectedLead.id === lead.id ? C.white : C.ink,
              border: `1px solid ${selectedLead.id === lead.id ? C.base : C.border}`,
            }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
              style={{
                backgroundColor: selectedLead.id === lead.id ? 'rgba(255,255,255,0.2)' : C.paperDeep,
                color: selectedLead.id === lead.id ? C.white : C.inkSoft,
              }}
            >
              {lead.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </span>
            {lead.name.split(' ')[0]}
          </button>
        ))}
      </div>

      <div key={`thread-${selectedLead.id}`} className="rounded-2xl p-4" style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-semibold text-sm" style={{ color: C.ink }}>{selectedLead.name}</div>
            <div className="text-xs" style={{ color: C.inkSoft }}>{selectedLead.phone}</div>
          </div>
          <SourceTag source={selectedLead.source} />
        </div>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {selectedLead.thread.map((m, i) => (
            <FadeUp key={i} delay={i * 90} className={`flex ${m.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="rounded-2xl px-3 py-2 text-sm"
                style={{
                  backgroundColor: m.sender === 'agent' ? C.base : C.paper,
                  color: m.sender === 'agent' ? C.white : C.ink,
                  maxWidth: '80%',
                }}
              >
                {m.text}
              </div>
            </FadeUp>
          ))}
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-2xl p-4 space-y-3 transition-shadow duration-300"
        style={{ backgroundColor: C.white, border: `1px solid ${C.accent}`, boxShadow: extracting ? `0 0 0 4px ${C.accentSoft}` : 'none' }}
      >
        {replySent && <FadeOut color={C.scoreHigh} />}
        <div className="flex items-center gap-2">
          <Sparkles size={16} color={C.accent} style={{ transform: sparklePulse ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.6s ease-in-out' }} />
          <span className="text-sm font-semibold" style={{ color: C.ink }}>AI assistant</span>
        </div>
        <textarea
          value={draftMessage}
          onChange={(e) => setDraftMessage(e.target.value)}
          rows={2}
          className="w-full rounded-xl p-3 text-sm outline-none resize-none"
          style={{ backgroundColor: C.paper, border: `1px solid ${C.border}`, color: C.ink }}
          placeholder="Paste or edit a customer message to test..."
        />
        <button
          onClick={onExtract}
          disabled={extracting || !draftMessage.trim()}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ backgroundColor: C.accent, color: C.white, opacity: extracting || !draftMessage.trim() ? 0.85 : 1 }}
        >
          <Sparkles size={14} />
          {extracting ? <LoadingDots /> : 'Extract details'}
        </button>

        {extraction && (
          <div className="space-y-2 pt-1">
            <ExtractionField icon={Building2} label="Property" value={extraction.property} index={0} />
            <ExtractionField icon={Bed} label="Bedrooms" value={extraction.bedrooms} index={1} />
            <ExtractionField icon={MapPin} label="Location" value={extraction.location} index={2} />
            <ExtractionField icon={DollarSign} label="Budget" value={extraction.budget ? formatNaira(extraction.budget) : null} index={3} />
            <ExtractionField icon={Zap} label="Intent" value={extraction.intent !== 'Unclear' ? extraction.intent : null} index={4} />
            <FadeUp delay={450} className="flex items-center justify-between rounded-xl px-3 py-2" style={{ backgroundColor: C.accentSoft }}>
              <span className="text-xs font-medium" style={{ color: C.ink }}>Lead score</span>
              <div className="flex items-center gap-2">
                <ScoreBadge score={extraction.score} pulse={extraction.score >= 75} />
                <span className="text-xs font-semibold" style={{ color: C.ink }}>{extraction.priority} priority</span>
              </div>
            </FadeUp>
          </div>
        )}

        {suggestedReply && (
          <FadeUp className="space-y-2 pt-1">
            <div className="text-xs font-semibold" style={{ color: C.inkSoft }}>Suggested reply</div>
            <textarea
              value={suggestedReply}
              onChange={(e) => setSuggestedReply(e.target.value)}
              rows={3}
              className="w-full rounded-xl p-3 text-sm outline-none resize-none"
              style={{ backgroundColor: C.paper, border: `1px solid ${C.border}`, color: C.ink }}
            />
            <button
              onClick={onSend}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-transform duration-200 hover:scale-105 active:scale-95"
              style={{ backgroundColor: replySent ? C.scoreHigh : C.base, color: C.white }}
            >
              {replySent ? <PopIn key="sent"><CheckCircle2 size={14} /></PopIn> : <Send size={14} />}
              {replySent ? 'Sent' : 'Send reply'}
            </button>
          </FadeUp>
        )}
      </div>
    </div>
  );
}

function IntegrationsView() {
  const dotOn = usePulse(true, 800);
  const channels = [
    { name: 'Instagram', handle: '@primehomeslagos', Icon: Instagram, color: C.instagram, synced: '3 min ago' },
    { name: 'WhatsApp Business', handle: '+234 801 234 5678', Icon: MessageCircle, color: C.whatsapp, synced: '1 min ago' },
    { name: 'Facebook Messenger', handle: 'Prime Homes Nigeria', Icon: Facebook, color: C.facebook, synced: '5 min ago' },
    { name: 'Website form', handle: 'primehomeslagos.com', Icon: Globe, color: C.website, synced: '12 min ago' },
  ];
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: C.ink }}>Integrations</h1>
        <p className="text-sm mt-1" style={{ color: C.inkSoft }}>Every channel below was connected by the PropertyFlow team, not by you. Nothing to set up here.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {channels.map((ch, i) => (
            <FadeUp
              key={ch.name}
              delay={i * 90}
              className="rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-95"
              style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 hover:rotate-6"
                  style={{ backgroundColor: `${ch.color}1A`, color: ch.color }}
                >
                  <ch.Icon size={18} />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate" style={{ color: C.ink }}>{ch.name}</div>
                  <div className="text-xs truncate" style={{ color: C.inkSoft }}>{ch.handle}</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: C.scoreHigh }}>
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: C.scoreHigh, opacity: dotOn ? 1 : 0.35, transition: 'opacity 0.8s ease-in-out' }}
                  />
                  Connected
                </span>
                <span className="text-xs" style={{ color: C.inkSoft }}>Synced {ch.synced}</span>
              </div>
            </FadeUp>
        ))}
      </div>
    </div>
  );
}

/* ---------- Nav ---------- */
const NAV = [
  { key: 'overview', label: 'Overview', Icon: Home },
  { key: 'leads', label: 'Leads', Icon: Users },
  { key: 'pipeline', label: 'Pipeline', Icon: Kanban },
  { key: 'conversations', label: 'Conversations', Icon: MessageCircle },
  { key: 'integrations', label: 'Integrations', Icon: Plug },
];

/* ---------- App ---------- */
export default function PropertyFlowDashboard() {
  const [splashVisible, setSplashVisible] = useState(true);
  const [splashMounted, setSplashMounted] = useState(true);
  const [tab, setTab] = useState('overview');
  const [leadsState, setLeadsState] = useState(INITIAL_LEADS);
  const [selectedLeadId, setSelectedLeadId] = useState(INITIAL_LEADS[0].id);
  const [draftMessage, setDraftMessage] = useState(INITIAL_LEADS[0].thread[INITIAL_LEADS[0].thread.length - 1].text);
  const [extraction, setExtraction] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [suggestedReply, setSuggestedReply] = useState('');
  const [replySent, setReplySent] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);

  const splashPulse = usePulse(splashMounted, 900);

  useEffect(() => {
    const t1 = setTimeout(() => setSplashVisible(false), 550);
    const t2 = setTimeout(() => setSplashMounted(false), 850);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const selectedLead = leadsState.find((l) => l.id === selectedLeadId) || leadsState[0];

  const stats = {
    total: leadsState.length,
    newToday: leadsState.filter((l) => l.isNewToday).length,
    followUps: leadsState.filter((l) => l.followUpDue).length,
    closed: leadsState.filter((l) => l.status === 'Closed').length,
  };

  const notifications = [
    ...leadsState.filter((l) => l.isNewToday).map((l) => ({
      id: `new-${l.id}`,
      text: `New lead: ${l.name} wants a ${l.property ? l.property.toLowerCase() : 'property'} in ${l.location}`,
    })),
    ...leadsState.filter((l) => l.followUpDue).map((l) => ({ id: `fu-${l.id}`, text: `Follow-up due: ${l.name}` })),
  ];

  function selectLead(lead) {
    setSelectedLeadId(lead.id);
    setDraftMessage(lead.thread[lead.thread.length - 1].text);
    setExtraction(null);
    setSuggestedReply('');
    setReplySent(false);
    setTab('conversations');
  }

  function handleExtract() {
    setExtracting(true);
    setExtraction(null);
    setTimeout(() => {
      const result = extractLeadInfo(draftMessage);
      setExtraction(result);
      setSuggestedReply(buildSuggestedReply(selectedLead, result));
      setExtracting(false);
    }, 650);
  }

  function setLeadStage(leadId, stage) {
    setLeadsState((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: stage } : l)));
  }

  function handleSendReply() {
    setReplySent(true);
    setTimeout(() => setReplySent(false), 2200);
  }

  const activeNavIndex = NAV.findIndex((n) => n.key === tab);

  const notifPanel = (
    <>
      <div className="px-3 py-2 text-xs font-semibold" style={{ color: C.inkSoft, borderBottom: `1px solid ${C.border}` }}>
        Notifications
      </div>
      {notifications.length === 0 ? (
        <div className="px-3 py-3 text-xs" style={{ color: C.inkSoft }}>You're all caught up.</div>
      ) : (
        notifications.map((n) => (
          <div key={n.id} className="px-3 py-2 text-xs" style={{ color: C.ink, borderBottom: `1px solid ${C.border}` }}>
            {n.text}
          </div>
        ))
      )}
    </>
  );

  return (
    <div className="min-h-screen w-full flex" style={{ backgroundColor: C.paper, fontFamily: 'IBM Plex Sans, sans-serif' }}>
      {splashMounted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300"
          style={{ backgroundColor: C.base, opacity: splashVisible ? 1 : 0 }}
        >
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: C.accent, transform: splashPulse ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.9s ease-in-out' }}
            >
              <Home size={28} color={C.white} />
            </div>
            <span className="text-lg" style={{ color: C.white, fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600 }}>PropertyFlow</span>
          </div>
        </div>
      )}

      <div className="hidden md:flex flex-col w-56 shrink-0 p-4" style={{ backgroundColor: C.base }}>
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: C.accent }}>
            <Home size={14} color={C.white} />
          </div>
          <span className="font-semibold text-sm" style={{ color: C.white, fontFamily: 'Space Grotesk, sans-serif' }}>PropertyFlow</span>
        </div>
        <nav className="relative flex flex-col gap-1">
          <div
            className="absolute left-0 top-0 w-full rounded-xl"
            style={{ height: '44px', backgroundColor: C.baseLight, transform: `translateY(${activeNavIndex * 48}px)`, transition: 'transform 0.3s ease-out' }}
          />
          {NAV.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className="relative z-10 w-full flex items-center gap-3 rounded-xl px-3 h-11 text-sm font-medium transition-colors duration-200"
              style={{ color: tab === item.key ? C.white : 'rgba(255,255,255,0.65)' }}
            >
              {tab === item.key ? (
                <PopIn key="a"><item.Icon size={16} /></PopIn>
              ) : (
                <item.Icon key="i" size={16} />
              )}
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0">
        <div className="flex md:hidden items-center justify-between px-4 py-3" style={{ backgroundColor: C.base }}>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ backgroundColor: C.accent }}>
              <Home size={12} color={C.white} />
            </div>
            <span className="font-semibold text-sm" style={{ color: C.white, fontFamily: 'Space Grotesk, sans-serif' }}>PropertyFlow</span>
          </div>
          <Dropdown
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            align="right"
            width="16rem"
            trigger={
              <button onClick={() => setNotifOpen((v) => !v)} className="relative transition-transform duration-200 active:scale-90">
                <Bell size={18} color="rgba(255,255,255,0.85)" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full" style={{ backgroundColor: C.accent }} />
                )}
              </button>
            }
          >
            {notifPanel}
          </Dropdown>
        </div>

        <div className="hidden md:flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${C.border}` }}>
          <Dropdown
            open={companyOpen}
            onClose={() => setCompanyOpen(false)}
            width="12rem"
            trigger={
              <button onClick={() => setCompanyOpen((v) => !v)} className="flex items-center gap-1.5 text-sm transition-colors duration-200" style={{ color: C.inkSoft }}>
                Prime Homes Lagos
                <ChevronDown size={14} style={{ transform: companyOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
              </button>
            }
          >
            <DropdownItem active onClick={() => setCompanyOpen(false)}>Prime Homes Lagos</DropdownItem>
            <DropdownItem onClick={() => setCompanyOpen(false)}>Company settings</DropdownItem>
          </Dropdown>

          <Dropdown
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            align="right"
            width="18rem"
            trigger={
              <button onClick={() => setNotifOpen((v) => !v)} className="relative transition-transform duration-200 hover:scale-110 active:scale-90">
                <Bell size={18} color={C.inkSoft} />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full" style={{ backgroundColor: C.accent }} />
                )}
              </button>
            }
          >
            {notifPanel}
          </Dropdown>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {tab === 'overview' && <OverviewView leads={leadsState} stats={stats} onSelectLead={selectLead} />}
          {tab === 'leads' && <LeadsView leads={leadsState} onSelectLead={selectLead} />}
          {tab === 'pipeline' && <PipelineView leads={leadsState} onSetStage={setLeadStage} onSelectLead={selectLead} />}
          {tab === 'conversations' && (
            <ConversationsView
              leads={leadsState}
              selectedLead={selectedLead}
              onSelectLead={selectLead}
              draftMessage={draftMessage}
              setDraftMessage={setDraftMessage}
              onExtract={handleExtract}
              extracting={extracting}
              extraction={extraction}
              suggestedReply={suggestedReply}
              setSuggestedReply={setSuggestedReply}
              onSend={handleSendReply}
              replySent={replySent}
            />
          )}
          {tab === 'integrations' && <IntegrationsView />}
        </div>

        <div className="flex md:hidden fixed bottom-0 left-0 right-0 z-30 items-center justify-around py-2" style={{ backgroundColor: C.white, borderTop: `1px solid ${C.border}` }}>
          {NAV.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className="flex flex-col items-center gap-0.5 px-2 py-1 active:scale-90 transition-transform duration-150"
              style={{ color: tab === item.key ? C.base : C.inkSoft }}
            >
              {tab === item.key ? (
                <PopIn key="a"><item.Icon size={18} /></PopIn>
              ) : (
                <item.Icon key="i" size={18} />
              )}
              <span className="text-xs font-medium">{item.label}</span>
              <span className="w-1 h-1 rounded-full transition-opacity duration-300" style={{ backgroundColor: C.accent, opacity: tab === item.key ? 1 : 0 }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
