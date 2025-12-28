import React, { useState } from 'react';
import { User, FamilySettings, UserRole } from '../types';
import { backend } from '../services/backend';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  settings: FamilySettings;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, user, settings, onLogout, currentView, onChangeView, darkMode, toggleDarkMode 
}) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'لوحة المعلومات', icon: 'M4 6h16M4 12h16m-7 6h7' },
    { id: 'tree', label: 'شجرة العائلة', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { id: 'memories', label: 'الذكريات والمناسبات', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'khatma', label: 'ختمات القرآن', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  ];

  const logoSizeClasses = {
    small: 'w-12 h-12',
    medium: 'w-20 h-20',
    large: 'w-32 h-32'
  };

  const logoClass = logoSizeClasses[settings.logoSize || 'medium'];

  const getRoleName = (role: UserRole | undefined) => {
    switch (role) {
      case UserRole.SUPER_ADMIN: return 'مشرف عام';
      case UserRole.MEMBER: return 'عضو';
      case UserRole.PENDING: return 'قيد الانتظار';
      default: return '';
    }
  };

  let pageTitle = navItems.find(i => i.id === currentView)?.label;
  if (!pageTitle) {
      if (currentView === 'admin') pageTitle = 'لوحة التحكم';
      else if (currentView === 'profile') pageTitle = 'الملف الشخصي';
      else pageTitle = 'Family Roots';
  }

  return (
    <div className={`h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors duration-200 ${darkMode ? 'dark' : ''} overflow-hidden`}>
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 right-0 z-30 w-64 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 shadow-lg transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex flex-col items-center flex-shrink-0">
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt="Logo" className={`${logoClass} rounded-full object-cover mb-4 border-4 border-primary-100 dark:border-primary-900 shadow-sm`} />
          ) : (
             <div className={`${logoClass} rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-3xl mb-4 text-primary-600 dark:text-primary-300`}>
               🌳
             </div>
          )}
          <h1 className="font-bold text-xl text-gray-800 dark:text-white text-center">
            {settings.familyName ? `عائلة ${settings.familyName}` : 'شجرة العائلة'}
          </h1>
          <p className="text-xs text-gray-500 mt-1">{user?.fullName}</p>
          <span className="mt-1 px-2 py-0.5 rounded text-[10px] bg-primary-100 text-primary-700 font-bold tracking-wider">
            {getRoleName(user?.role)}
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { onChangeView(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                currentView === item.id 
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-bold shadow-sm' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <svg className="w-5 h-5 ms-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} /></svg>
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="p-4 text-center text-xs text-gray-400 dark:text-gray-600">
           © 2024 Family Roots
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Topbar */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 flex-shrink-0">
           <div className="flex items-center gap-4">
               {/* Mobile Toggle */}
               <button 
                 onClick={() => setSidebarOpen(true)} 
                 className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
               >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
               </button>
               
               {/* Page Title */}
               <h1 className="text-xl font-bold text-gray-800 dark:text-white truncate">
                 {pageTitle}
               </h1>
           </div>

           {/* Topbar Actions */}
           <div className="flex items-center gap-2">
              
              {/* Admin Panel Button */}
              {user?.role === UserRole.SUPER_ADMIN && (
                <button
                  onClick={() => onChangeView('admin')}
                  title="لوحة التحكم"
                  className={`p-2 rounded-lg transition-colors ${currentView === 'admin' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'}`}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
              )}

              {/* Theme Toggler */}
              <button
                onClick={toggleDarkMode}
                title={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                {darkMode ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                )}
              </button>
              
              <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1"></div>

              {/* Logout */}
              <button
                onClick={onLogout}
                title="تسجيل الخروج"
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              </button>
           </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto p-6 scroll-smooth bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
      </div>
    </div>
  );
};