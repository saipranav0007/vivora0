import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Shield, Sparkles } from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { Badge, EmptyState, PageHeader, ToggleSwitch } from '../components/ui';

export function NotificationsPage() {
  const {
    state,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    updateNotificationPrefs,
  } = useVivora();

  const [tab, setTab] = useState<'health' | 'caregiver' | 'updates' | 'prefs'>('health');

  const healthAlerts = state.notifications.filter(
    (n) => ['medication', 'appointment', 'followup', 'lab'].includes(n.category)
  );
  const caregiverAlerts = state.notifications.filter(
    (n) => n.category === 'missed_dose' || n.category === 'caregiver'
  );
  const infoTips = state.notifications.filter((n) => n.category === 'info');

  const list = tab === 'health' ? healthAlerts : tab === 'caregiver' ? caregiverAlerts : infoTips;

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Notifications & Reminders"
        subtitle="Health alerts and caregiver notifications are kept strictly separate from general tips or updates."
        helpContext="Notifications"
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read ({unreadCount})
            </button>
            <button
              type="button"
              onClick={clearReadNotifications}
              className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Trash2 className="h-4 w-4" /> Clear Read
            </button>
          </div>
        }
      />

      {/* Separated Channels Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'health', label: `Health Alerts (${healthAlerts.length})`, icon: Bell },
          { id: 'caregiver', label: `Caregiver Alerts (${caregiverAlerts.length})`, icon: Shield },
          { id: 'updates', label: `Tips & Updates (${infoTips.length})`, icon: Sparkles },
          { id: 'prefs', label: 'Preferences', icon: CheckCheck },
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

      {tab === 'prefs' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="vivora-card p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">Alert Categories</h2>
            <div className="divide-y divide-slate-100">
              <ToggleSwitch
                label="Medication & refill reminders"
                description="Timely reminders for ongoing daily medicines and low stock."
                checked={state.notificationPrefs.medicationAlerts}
                onChange={(v) => updateNotificationPrefs({ medicationAlerts: v })}
              />
              <ToggleSwitch
                label="Family caregiver missed-dose alerts"
                description="Alert designated caregivers when important doses are missed."
                checked={state.notificationPrefs.caregiverAlerts}
                onChange={(v) => updateNotificationPrefs({ caregiverAlerts: v })}
              />
              <ToggleSwitch
                label="Appointment & follow-up updates"
                description="Confirmations, reschedule options, and free follow-up reminders."
                checked={state.notificationPrefs.appointmentAlerts}
                onChange={(v) => updateNotificationPrefs({ appointmentAlerts: v })}
              />
              <ToggleSwitch
                label="Lab collection & report-ready alerts"
                description="Know when the collector is assigned and when reports arrive."
                checked={state.notificationPrefs.labAlerts}
                onChange={(v) => updateNotificationPrefs({ labAlerts: v })}
              />
              <ToggleSwitch
                label="General wellness tips (Optional — off by default)"
                description="Never mixed into urgent health notifications."
                checked={state.notificationPrefs.wellnessTips}
                onChange={(v) => updateNotificationPrefs({ wellnessTips: v })}
              />
            </div>
          </section>

          <section className="vivora-card p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">Delivery Channels & Frequency</h2>
            <div className="divide-y divide-slate-100">
              <ToggleSwitch
                label="SMS notifications"
                description="Helpful on low-network or basic phones."
                checked={state.notificationPrefs.channelSms}
                onChange={(v) => updateNotificationPrefs({ channelSms: v })}
              />
              <ToggleSwitch
                label="WhatsApp updates"
                description="Easy reading in Telugu, Hindi, or English."
                checked={state.notificationPrefs.channelWhatsapp}
                onChange={(v) => updateNotificationPrefs({ channelWhatsapp: v })}
              />
              <ToggleSwitch
                label="Email summaries"
                description="Invoices and monthly health summaries."
                checked={state.notificationPrefs.channelEmail}
                onChange={(v) => updateNotificationPrefs({ channelEmail: v })}
              />
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                Reminder Frequency
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['gentle', 'standard', 'persistent'] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => updateNotificationPrefs({ reminderFrequency: freq })}
                    className={`rounded-xl border py-2 text-xs font-semibold capitalize ${
                      state.notificationPrefs.reminderFrequency === freq
                        ? 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications in this category"
          description="You are all caught up right now."
        />
      ) : (
        <div className="space-y-3">
          {list.map((n) => {
            const member = state.familyMembers.find((m) => m.id === n.memberId);
            return (
              <div
                key={n.id}
                className={`vivora-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  !n.read ? 'border-teal-300 bg-teal-50/35' : ''
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />}
                    <Badge tone={n.priority === 'urgent' ? 'rose' : n.category === 'info' ? 'slate' : 'blue'}>
                      {n.category.replace('_', ' ')}
                    </Badge>
                    {member && <span className="text-xs font-semibold text-slate-500">{member.name}</span>}
                    <span className="text-xs text-slate-400">{n.timestamp}</span>
                  </div>
                  <h3 className="mt-1.5 font-bold text-slate-900">{n.title}</h3>
                  <p className="text-sm text-slate-600">{n.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {n.actionRoute && (
                    <Link to={n.actionRoute} className="vivora-btn-primary px-3.5 py-2 text-xs">
                      {n.actionLabel ?? 'Open'}
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="vivora-btn-secondary px-3 py-2 text-xs"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
