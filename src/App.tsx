import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VivoraProvider } from './context/VivoraContext';
import { AppLayout } from './components/AppLayout';
import { HomePage } from './pages/HomePage';
import { FamilyPage } from './pages/FamilyPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { ConsultationsPage } from './pages/ConsultationsPage';
import { RecordsPage } from './pages/RecordsPage';
import { MedicinesPage } from './pages/MedicinesPage';
import { LabsPage } from './pages/LabsPage';
import { SkinCheckPage } from './pages/SkinCheckPage';
import { WellnessPage } from './pages/WellnessPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { BillingPage } from './pages/BillingPage';
import { SupportPage } from './pages/SupportPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <VivoraProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/app/home" replace />} />
            <Route path="/app" element={<Navigate to="/app/home" replace />} />
            <Route path="/app/home" element={<HomePage />} />
            <Route path="/app/family" element={<FamilyPage />} />
            <Route path="/app/doctors" element={<DoctorsPage />} />
            <Route path="/app/consultations" element={<ConsultationsPage />} />
            <Route path="/app/records" element={<RecordsPage />} />
            <Route path="/app/medicines" element={<MedicinesPage />} />
            <Route path="/app/labs" element={<LabsPage />} />
            <Route path="/app/skin-check" element={<SkinCheckPage />} />
            <Route path="/app/wellness" element={<WellnessPage />} />
            <Route path="/app/notifications" element={<NotificationsPage />} />
            <Route path="/app/billing" element={<BillingPage />} />
            <Route path="/app/support" element={<SupportPage />} />
            <Route path="/app/privacy" element={<PrivacyPage />} />
            <Route path="/app/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/app/home" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </VivoraProvider>
  );
}
