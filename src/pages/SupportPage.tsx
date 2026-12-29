import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MessageCircle,
  Send,
  Headphones,
  Plus,
  ChevronDown,
  ChevronUp,
  Ticket,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { SupportTicket } from '../types';
import { formatDate } from '../utils/format';
import { Badge, Modal, PageHeader } from '../components/ui';

const FAQS = [
  {
    q: 'How does VIVORA keep family members’ records separate?',
    cat: 'Records & Privacy',
    a: 'Every family member gets a dedicated profile ID. Records, prescriptions, medicines, and appointments are filtered strictly by the active profile so they never mix.',
  },
  {
    q: 'Why do I see ₹0 platform fee during doctor booking?',
    cat: 'Billing & Refund',
    a: 'Based on our competitor research, late extra fees break user trust. VIVORA displays the full payable amount upfront before confirmation.',
  },
  {
    q: 'Can I reach a real person instead of a chatbot?',
    cat: 'General',
    a: 'Yes. Inside our Support Assistant below, click “Talk to a Human” anytime to escalate directly into a tracked support ticket without repeating your story.',
  },
  {
    q: 'How do refunds work when an appointment is cancelled?',
    cat: 'Billing & Refund',
    a: 'Cancelled slots automatically start a refund tracker in the Billing page with amount, reason, request date, and expected arrival date.',
  },
  {
    q: 'Is the AI skin observation a medical diagnosis?',
    cat: 'General',
    a: 'No. AI-generated observations are preliminary only and never replace a qualified dermatologist. In this frontend demo, results are simulated.',
  },
  {
    q: 'Does VIVORA work on slower mobile networks and in Telugu?',
    cat: 'General',
    a: 'Yes! Open Language & Access settings to switch to తెలుగు (Telugu) or हिन्दी (Hindi), enlarge text size, or enable Lightweight Mode.',
  },
];

export function SupportPage() {
  const { state, createSupportTicket, replySupportTicket, showToast } = useVivora();
  const [params] = useSearchParams();
  const initialTopic = params.get('topic') ?? '';

  const [tab, setTab] = useState<'help' | 'chat' | 'tickets'>(initialTopic ? 'tickets' : 'help');
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newTicketOpen, setNewTicketOpen] = useState(Boolean(initialTopic));
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  const [form, setForm] = useState({
    subject: initialTopic ? `Help needed with: ${initialTopic}` : '',
    category: 'General' as SupportTicket['category'],
    priority: 'Normal' as SupportTicket['priority'],
    linkedRef: '',
    description: '',
  });

  const [chatInput, setChatInput] = useState('');
  const [humanMode, setHumanMode] = useState(false);
  const [chatLog, setChatLog] = useState<{ sender: 'bot' | 'user' | 'human'; text: string }[]>([
    {
      sender: 'bot',
      text: 'Hi! I’m the VIVORA Care Assistant (demo). Ask about appointments, refunds, medicines, or tap “Talk to a Human” anytime.',
    },
  ]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQS.filter(
      (f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    createSupportTicket({
      subject: form.subject.trim(),
      category: form.category,
      priority: form.priority,
      description: form.description.trim(),
      linkedRef: form.linkedRef.trim() || undefined,
    });
    setNewTicketOpen(false);
    setTab('tickets');
    setForm({ subject: '', category: 'General', priority: 'Normal', linkedRef: '', description: '' });
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatLog((prev) => [...prev, { sender: 'user' as const, text: msg }]);
    setChatInput('');
    window.setTimeout(() => {
      setChatLog((prev) => [
        ...prev,
        {
          sender: humanMode ? ('human' as const) : ('bot' as const),
          text: humanMode
            ? 'Care Coordinator (Simulated): Thanks for explaining. I have attached this note to your support queue — we’ll update your ticket status shortly.'
            : msg.toLowerCase().includes('refund')
              ? 'You can track every refund with its expected date under Services → Billing. Need a human to check a specific invoice?'
              : 'Got it! For order- or medicine-specific concerns, medicine complaints get urgent priority. You can tap “Talk to a Human” below anytime.',
        },
      ]);
    }, 500);
  };

  const handoverToHuman = () => {
    setHumanMode(true);
    setChatLog((prev) => [
      ...prev,
      {
        sender: 'human' as const,
        text: 'Switched to Human Care Coordinator (Simulated Handover). No chatbot loops — share your concern and we’ll track it clearly.',
      },
    ]);
    showToast({ type: 'success', title: 'Connected to Care Coordinator (Demo)' });
  };

  const activeTicket = selectedTicket
    ? state.supportTickets.find((t) => t.id === selectedTicket.id) ?? selectedTicket
    : null;

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Customer Support"
        subtitle="In healthcare, support is part of the product. Reach a person easily with tracked ticket numbers."
        actions={
          <button
            type="button"
            onClick={() => setNewTicketOpen(true)}
            className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" /> Register Complaint / Ticket
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'help', label: 'Searchable FAQs', icon: Search },
          { id: 'chat', label: 'Assistant & Human Handover', icon: MessageCircle },
          { id: 'tickets', label: `My Tickets (${state.supportTickets.length})`, icon: Ticket },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === item.id ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'help' && (
        <div className="space-y-4">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="vivora-input pl-9"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search FAQs (refund, records, Telugu, AI...)"
            />
          </div>
          <div className="space-y-2.5">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="vivora-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <div>
                      <Badge tone="slate">{faq.cat}</Badge>
                      <p className="mt-1 font-bold text-slate-900">{faq.q}</p>
                    </div>
                    {isOpen ? <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" /> : <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-sm text-slate-700">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'chat' && (
        <div className="vivora-card flex h-[480px] flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Headphones className="h-5 w-5 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {humanMode ? 'Care Coordinator (Simulated)' : 'VIVORA Care Assistant (Demo)'}
                </p>
                <p className="text-[11px] text-slate-500">Medicine & safety issues are always prioritized.</p>
              </div>
            </div>
            {!humanMode && (
              <button
                type="button"
                onClick={handoverToHuman}
                className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-teal-800"
              >
                <Headphones className="h-3.5 w-3.5" /> Talk to a Human
              </button>
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-4">
            {chatLog.map((m, i) => (
              <div
                key={i}
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.sender === 'user'
                    ? 'ml-auto bg-teal-700 text-white'
                    : m.sender === 'human'
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border border-slate-200 bg-white text-slate-800'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={sendChat} className="flex gap-2 border-t border-slate-100 bg-white p-3.5">
            <input
              className="vivora-input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about a refund, order, appointment, or report..."
            />
            <button type="submit" className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm">
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="grid gap-4 md:grid-cols-2">
          {state.supportTickets.map((tkt) => (
            <article key={tkt.id} className="vivora-card flex flex-col p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{tkt.ticketNumber}</span>
                <div className="flex gap-1.5">
                  <Badge tone={tkt.priority === 'Urgent' ? 'rose' : 'slate'}>{tkt.priority}</Badge>
                  <Badge tone={tkt.status === 'Resolved' ? 'emerald' : tkt.status === 'In Progress' ? 'blue' : 'amber'}>
                    {tkt.status}
                  </Badge>
                </div>
              </div>
              <h3 className="mt-2 font-bold text-slate-900">{tkt.subject}</h3>
              <p className="mt-1 text-xs text-slate-600">{tkt.description}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {tkt.category} · {formatDate(tkt.createdAt)}
                  {tkt.linkedRef ? ` · Ref: ${tkt.linkedRef}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTicket(tkt)}
                  className="font-semibold text-teal-700 hover:underline"
                >
                  Open Thread ({tkt.messages.length}) →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* New Ticket Modal */}
      <Modal
        open={newTicketOpen}
        onClose={() => setNewTicketOpen(false)}
        title="Register Support Ticket"
        subtitle="Attach an order or appointment reference for faster resolution."
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subject *</label>
            <input
              required
              className="vivora-input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Brief summary of the issue"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                className="vivora-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as SupportTicket['category'] })}
              >
                <option>General</option>
                <option>Appointment</option>
                <option>Medicine Order</option>
                <option>Lab Test</option>
                <option>Billing & Refund</option>
                <option>Records & Privacy</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
              <select
                className="vivora-input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as SupportTicket['priority'] })}
              >
                <option>Normal</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Linked Order / Invoice / Appointment ID (Optional)</label>
            <input
              className="vivora-input"
              value={form.linkedRef}
              onChange={(e) => setForm({ ...form, linkedRef: e.target.value })}
              placeholder="e.g., VIV-INV-2026-1041"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Details *</label>
            <textarea
              required
              rows={3}
              className="vivora-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain what happened so we can help quickly..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNewTicketOpen(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="vivora-btn-primary px-5 py-2 text-sm">
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>

      {/* Ticket Thread Modal */}
      <Modal
        open={Boolean(activeTicket)}
        onClose={() => setSelectedTicket(null)}
        title={activeTicket ? `${activeTicket.ticketNumber} · ${activeTicket.subject}` : 'Ticket'}
        subtitle={activeTicket ? `${activeTicket.category} · Status: ${activeTicket.status}` : ''}
      >
        {activeTicket && (
          <div className="space-y-4">
            <div className="max-h-60 space-y-2.5 overflow-y-auto rounded-2xl bg-slate-50 p-3.5">
              {activeTicket.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                    m.sender === 'user' ? 'ml-auto bg-teal-700 text-white' : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p>{m.text}</p>
                  <p className={`mt-1 text-[10px] ${m.sender === 'user' ? 'text-teal-100' : 'text-slate-400'}`}>
                    {m.time}
                  </p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                replySupportTicket(activeTicket.id, replyText.trim());
                setReplyText('');
              }}
              className="flex gap-2"
            >
              <input
                className="vivora-input"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Add a reply..."
              />
              <button type="submit" className="vivora-btn-primary px-4 py-2 text-sm">
                Reply
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
