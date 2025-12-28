import React, { useEffect, useState } from 'react';
import { backend } from './services/backend'; 
import { AppState, UserRole } from './types';
import { Layout } from './components/Layout';
import { SetupWizard } from './components/SetupWizard';
import { FamilySettingsWizard } from './components/FamilySettingsWizard';
import { EmailVerification } from './components/EmailVerification';
import { Auth } from './components/Auth';
import { FamilyTree } from './components/FamilyTree';
import { MemoriesEvents } from './components/MemoriesEvents';
import { KhatmaTracker } from './components/KhatmaTracker';
import { AdminPanel } from './components/AdminPanel';
import { UserProfile } from './components/UserProfile';
import { ForcePasswordChange } from './components/ForcePasswordChange'; // Imported
import { Card } from './components/UIComponents';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

function App() {
  const [appState, setAppState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark';
    setDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');

    const unsubscribe = backend.subscribe((newData) => {
      // Force a new object reference to ensure React detects the change
      setAppState({ ...newData });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    if (newMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">تحميل...</div>;
  if (!appState) return null;

  // --- Logic Flow ---

  // 1. User IS Logged In
  if (appState.currentUser) {
    // 1.a. Force Password Change (Temporary Password)
    if (appState.currentUser.mustChangePassword) {
      return <ForcePasswordChange />;
    }

    // 1.b. Not Verified (Legacy logic, mostly skipped in new flow but kept for safety)
    if (!appState.currentUser.isVerified && !appState.currentUser.mustChangePassword) {
      // Usually users created by Admin are auto-verified, but if this exists:
      return <EmailVerification user={appState.currentUser} />;
    }

    // 1.c. Verified BUT Global Settings Not Init => Family Settings Wizard
    if (!appState.settings.isInitialized) {
      return <FamilySettingsWizard />;
    }

    // 1.d. Main App
    const renderContent = () => {
      switch (currentView) {
        case 'dashboard':
          return <Dashboard data={appState} onViewChange={setCurrentView} />;
        case 'tree':
          return <FamilyTree data={appState} />;
        case 'memories':
          return <MemoriesEvents data={appState} refresh={() => {}} />;
        case 'khatma':
          return <KhatmaTracker data={appState} refresh={() => {}} />;
        case 'profile':
          return <UserProfile user={appState.currentUser!} currentUser={appState.currentUser!} allUsers={appState.users} />;
        case 'admin':
          if (appState.currentUser?.role === UserRole.SUPER_ADMIN) {
             return <AdminPanel data={appState} />;
          }
          return <div className="p-10 text-center text-red-500">تم رفض الوصول</div>;
        default:
          return <div className="p-10 text-center text-gray-500">الصفحة غير موجودة</div>;
      }
    };

    return (
      <Layout 
        user={appState.currentUser} 
        settings={appState.settings}
        onLogout={async () => { await backend.logout(); }}
        currentView={currentView}
        onChangeView={setCurrentView}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      >
        {renderContent()}
      </Layout>
    );
  }

  // 2. User is NOT Logged In

  // 2.a. If System is NOT initialized => First Run (Register Admin)
  if (!appState.settings.isInitialized) {
     return <SetupWizard onComplete={() => {}} />;
  }

  // 2.b. System Initialized => Auth (Login)
  return <Auth onLoginSuccess={() => {}} settings={appState.settings} />;
}

const Dashboard: React.FC<{ data: AppState, onViewChange: (v: string) => void }> = ({ data, onViewChange }) => {
  return (
    <div className="space-y-6">
       <Card className="flex items-center justify-between bg-gradient-to-r from-primary-600 to-primary-800 text-white border-none">
          <div>
             <h2 className="text-2xl font-bold mb-2">مرحباً، {data.currentUser?.firstName}</h2>
             <p className="opacity-90">يمكنك الآن إدارة ملفك الشخصي وإضافة أفراد عائلتك.</p>
          </div>
          <button onClick={() => onViewChange('profile')} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition">
             عرض ملفي الشخصي
          </button>
       </Card>
       {/* Stats ... */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center p-4">
             <div className="text-3xl font-bold text-primary-600">{data.users.length}</div>
             <div className="text-sm text-gray-500">أفراد العائلة</div>
          </Card>
          <Card className="text-center p-4">
             <div className="text-3xl font-bold text-green-600">{data.khatmas.length}</div>
             <div className="text-sm text-gray-500">ختمات نشطة</div>
          </Card>
       </div>
    </div>
  );
};

export default App;