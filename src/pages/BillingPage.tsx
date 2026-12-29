import { useState } from 'react';
import { ReceiptText, Download, RefreshCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { BillingTransaction } from '../types';
import { downloadTextFile, formatDate, formatINR } from '../utils/format';
import { Badge, DisclaimerBanner, Modal, PageHeader } from '../components/ui';

export function BillingPage() {
  const { state } = useVivora();
  const [selectedTxn, setSelectedTxn] = useState<BillingTransaction | null>(null);

  const totalSpent = state.transactions
    .filter((t) => t.status === 'paid')
    .reduce((sum, t) => sum + t.totalAmount, 0);

  const totalRefunds = state.refunds.reduce((sum, r) => sum + r.amount, 0);

  const handleDownloadInvoice = (txn: BillingTransaction) => {
    const member = state.familyMembers.find((m) => m.id === txn.memberId);
    const content = [
      'VIVORA — Itemised Tax Invoice (Frontend Demo)',
      '=============================================',
      `Invoice Number: ${txn.invoiceNumber}`,
      `Date: ${txn.date}`,
      `Family Member: ${member?.name ?? 'Member'}`,
      `Service: ${txn.title}`,
      `Payment Method: ${txn.paymentMethod}`,
      `Status: ${txn.status}`,
      '',
      'Line Items:',
      ...txn.items.map((item) => `  - ${item.label}: ${formatINR(item.amount)}`),
      '',
      `TOTAL PAYABLE: ${formatINR(txn.totalAmount)}`,
      '',
      'Note: Simulated receipt for demonstration only. No real financial transaction occurred.',
    ].join('\n');
    downloadTextFile(`${txn.invoiceNumber}.txt`, content);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Payments & Billing"
        subtitle="Transparent itemised invoices, zero hidden platform fees, and clear refund tracking."
        helpContext="Billing & Refunds"
      />

      <DisclaimerBanner
        tone="teal"
        text="Simulated Billing Interface: UPI, Card, and Net Banking options are demonstrated for UX only. No real transactions occur."
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="vivora-card p-5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">Total Demo Spend</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatINR(totalSpent)}</p>
          <p className="mt-1 text-xs text-emerald-700">₹0 hidden platform fees</p>
        </div>
        <div className="vivora-card p-5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">Invoices Logged</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{state.transactions.length}</p>
          <p className="mt-1 text-xs text-slate-500">All downloadable anytime</p>
        </div>
        <div className="vivora-card p-5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">Tracked Refunds</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatINR(totalRefunds)}</p>
          <p className="mt-1 text-xs text-teal-700">{state.refunds.length} refunds tracked with ETA</p>
        </div>
      </div>

      {/* Refund Tracker */}
      <section className="vivora-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <RefreshCcw className="h-4.5 w-4.5 text-teal-700" />
          Refund Tracker
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {state.refunds.map((ref) => {
            const steps = ['Initiated', 'Under Review', 'Processed', 'Completed'];
            const activeIdx = steps.indexOf(ref.status);
            return (
              <div key={ref.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">{formatINR(ref.amount)}</p>
                    <p className="text-xs text-slate-600">{ref.reason}</p>
                  </div>
                  <Badge tone={ref.status === 'Completed' ? 'emerald' : 'blue'}>{ref.status}</Badge>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
                  {steps.map((s, idx) => (
                    <div
                      key={s}
                      className={`rounded-lg px-1 py-1.5 ${
                        idx <= activeIdx ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {s}
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Requested: {formatDate(ref.requestDate)} · Expected by: <strong>{formatDate(ref.expectedDate)}</strong>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Transactions / Itemised Invoices */}
      <section className="vivora-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ReceiptText className="h-4.5 w-4.5 text-teal-700" />
            Itemised Invoices & Transactions
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" /> UPI-first demo checkout
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.transactions.map((txn) => {
                const member = state.familyMembers.find((m) => m.id === txn.memberId);
                return (
                  <tr key={txn.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{txn.invoiceNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{txn.title}</p>
                      <p className="text-xs text-slate-500">{txn.category} · {formatDate(txn.date)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{member?.name ?? 'Member'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{txn.paymentMethod}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatINR(txn.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={txn.status === 'paid' ? 'emerald' : 'amber'}>
                        {txn.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTxn(txn)}
                          className="vivora-btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadInvoice(txn)}
                          className="vivora-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs"
                        >
                          <Download className="h-3 w-3" /> Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={selectedTxn?.invoiceNumber ?? 'Invoice'}
        subtitle={selectedTxn ? `${selectedTxn.title} · ${formatDate(selectedTxn.date)}` : ''}
        maxWidth="max-w-md"
      >
        {selectedTxn && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              {selectedTxn.items.map((item) => (
                <div key={item.label} className="flex justify-between py-1">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold text-slate-900">{formatINR(item.amount)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Total Paid</span>
                <span>{formatINR(selectedTxn.totalAmount)}</span>
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Paid via {selectedTxn.paymentMethod} (Simulated Demo)
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelectedTxn(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadInvoice(selectedTxn)}
                className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
              >
                <Download className="h-4 w-4" /> Download Invoice
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
