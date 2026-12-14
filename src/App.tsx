import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PeopleView from './views/PeopleView';
import PersonDetailView from './views/PersonDetailView';
import EntryFormView from './views/EntryFormView';
import CalibrationNudge from './components/CalibrationNudge';
import AppLayout from './components/AppLayout';
import LockScreen from './components/LockScreen';
import Onboarding, { shouldShowOnboarding } from './components/Onboarding';
import PrivacyNotice, { shouldShowPrivacyNotice } from './components/PrivacyNotice';
import { ToastProvider } from './components/Toast';
import { ThemeProvider } from './components/ThemeProvider';
import Settings from './components/Settings';
import LandingPage from './views/LandingPage';
import TacticLibrary from './views/TacticLibrary';
import PrivacyPolicy from './views/PrivacyPolicy';
import TermsOfService from './views/TermsOfService';
import RefundPolicy from './views/RefundPolicy';
import { checkAndSendReminders } from './utils/notifications';
import { isPinSet } from './utils/pin';

function AppRouter() {
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(shouldShowOnboarding());
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(shouldShowPrivacyNotice());
  const [locked, setLocked] = useState(isPinSet());

  useEffect(() => {
    checkAndSendReminders();
    const interval = setInterval(checkAndSendReminders, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = () => setLocked(isPinSet());
    window.addEventListener('pin-changed', handler);
    return () => window.removeEventListener('pin-changed', handler);
  }, []);

  if (locked) {
    return (
      <ThemeProvider>
        <LockScreen onUnlock={() => setLocked(false)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <div className="min-h-screen bg-paper">
          {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
          {!showOnboarding && showPrivacyNotice && <PrivacyNotice onAccept={() => setShowPrivacyNotice(false)} />}
          <CalibrationNudge />
          <AppLayout selectedPersonId={selectedPersonId} onSelectPerson={setSelectedPersonId}>
            <Routes>
              <Route path="/" element={
                <PeopleView selectedPersonId={selectedPersonId} onSelectPerson={setSelectedPersonId} />
              } />
              <Route path="/library" element={<TacticLibrary />} />
              <Route path="/person/:id" element={
                <PersonDetailView selectedPersonId={selectedPersonId} onSelectPerson={setSelectedPersonId} />
              } />
              <Route path="/entry/:personId" element={<EntryFormView />} />
              <Route path="/entry/:personId/:entryId" element={<EntryFormView />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </AppLayout>
        </div>
      </ToastProvider>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages */}
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />

        {/* App */}
        <Route path="*" element={<AppRouter />} />
      </Routes>
    </Router>
  );
}

export default App;
