# VIVORA — One Health. One App.

An integrated, family-first healthcare and wellness frontend platform built around **trust, transparency, regional accessibility (English / తెలుగు / हिन्दी), and connected medical records**.

## Live Demo

- **Netlify:** https://vivora-family-health.netlify.app/app/home *(note: visibility follows project settings in Netlify)*

## Product Principles

1. **Family-first healthcare** — Separate health profiles, records, appointments, and caregiver permissions from day one.
2. **Telugu-first regional accessibility** — Live English, Telugu (`తెలుగు`), and Hindi (`हिन्दी`) switcher, adjustable text sizes, high contrast, voice search, and Lightweight Mode for low-end phones & weak networks.
3. **Connected medical records** — Searchable chronological health timeline, expiry-based temporary sharing links, and access history log.
4. **Trust, transparency & simplicity** — Calm home dashboard (*"What do you need help with today?"*), full upfront INR pricing (`₹0` hidden platform fee), refund tracking, separated health alerts, and human-handover support.

## Modules Included

- **Home Dashboard** (`/app/home`) — Priority status card, 5 quick actions, medication reminders, upcoming appointments, alerts, wellness snapshot, and family switcher.
- **Family Profiles** (`/app/family`) — Add/edit/delete profiles, caregiver permission toggles, and missed-dose caregiver alerts.
- **Doctor Discovery & Booking** (`/app/doctors`) — 8 specialties with plain-language labels, filters (language, fee, distance, experience, mode), slot recheck, cancel/refund flow, and one-tap rebooking.
- **Online Consultations** (`/app/consultations`) — Simulated waiting room, Video / Audio / Chat modes, weak-network audio switch, and Save to Medical Records.
- **Medical Records Vault** (`/app/records`) — Timeline, file upload & preview, manual entries, downloads, expiry-based share links, and access history.
- **Medicine Management** (`/app/medicines`) — Morning / Afternoon / Evening / Night timetable, Taken / Missed tracking, caregiver alert triggers, add/edit/remove, refill reminders, and repeat orders.
- **Lab Tests & Diagnostics** (`/app/labs`) — Inclusions/exclusions, home sample pickup slots, live tracking timeline, and plain-language report summaries.
- **AI Skin Observation** (`/app/skin-check`) — Photo upload, quality guidance, clearly labelled simulated preliminary observations, 2-photo comparison, photo deletion, and dermatologist escalation.
- **Wellness Tracking** (`/app/wellness`) — Gentle steps, water, sleep, mood tracking, and simple Recharts weekly charts.
- **Notifications, Billing, Support, Privacy & Accessibility** (`/app/notifications`, `/app/billing`, `/app/support`, `/app/privacy`, `/app/settings`).

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **React Router** (`BrowserRouter` with SPA rewrites for Netlify & Vercel)
- **Lucide Icons** & **Recharts**
- **State & Persistence:** Browser-side React Context + `localStorage` (`vivora_healthcare_state_v1`)

> **Frontend demonstration only:** No backend, database, API keys, real payments, or real medical diagnosis are connected. All sample profiles, reports, prescriptions, and AI skin observations are fictional demonstration data.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
