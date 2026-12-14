import React, { useState } from 'react';
import {
  Building2,
  Calculator,
  Camera,
  HardHat,
  Inbox,
  IndianRupee,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Users,
  X,
  FileArchive,
} from 'lucide-react';
import { Language, NavTab } from './types';
import { TRANSLATIONS } from './i18n';
import { useAppStore } from './store/useAppStore';
import { BrandLogo } from './components/BrandLogo';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PublicPortal } from './components/PublicPortal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { DashboardView } from './components/DashboardView';
import { CustomersView } from './components/CustomersView';
import { ProjectsView } from './components/ProjectsView';
import { EstimatesView } from './components/EstimatesView';
import { FinancesView } from './components/FinancesView';
import { LabourView } from './components/LabourView';
import { MaterialsView } from './components/MaterialsView';
import { GalleryView } from './components/GalleryView';
import { EnquiriesView } from './components/EnquiriesView';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const {
    state,
    isLoading,
    isAdmin,
    toast,
    loginAdmin,
    logoutAdmin,
    submitEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    convertEnquiryToCustomer,
    addProject,
    updateProject,
    deleteProject,
    addProjectUpdate,
    saveEstimate,
    deleteEstimate,
    addTransaction,
    deleteTransaction,
    addWorker,
    deleteWorker,
    markAttendance,
    addLabourPayment,
    addMaterial,
    deleteMaterial,
    recordMaterialEntry,
    addGalleryPhoto,
    deleteGalleryPhoto,
    updateSettings,
    resetToSampleData,
    importBackupJson,
  } = useAppStore();

  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = TRANSLATIONS[lang];
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'hi' : 'en'));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B1F3A] flex flex-col items-center justify-center text-white gap-4">
        <BrandLogo variant="light" />
        <div className="w-40 h-1.5 bg-white/15 rounded-full overflow-hidden">
          <div className="h-full w-1/2 bg-[#D4AF37] animate-pulse rounded-full" />
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'projects', label: t.nav.projects, icon: <Building2 className="w-4 h-4" /> },
    { id: 'customers', label: t.nav.customers, icon: <Users className="w-4 h-4" /> },
    { id: 'estimates', label: t.nav.estimates, icon: <Calculator className="w-4 h-4" /> },
    { id: 'finances', label: t.nav.finances, icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'labour', label: t.nav.labour, icon: <HardHat className="w-4 h-4" /> },
    { id: 'materials', label: t.nav.materials, icon: <Package className="w-4 h-4" /> },
    { id: 'gallery', label: t.nav.gallery, icon: <Camera className="w-4 h-4" /> },
    {
      id: 'enquiries',
      label: t.nav.enquiries,
      icon: <Inbox className="w-4 h-4" />,
      badge: state.enquiries.filter((e) => e.status === 'New').length,
    },
  ];

  const handleTabSelect = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {!isAdmin ? (
        <PublicPortal
          lang={lang}
          onToggleLang={toggleLang}
          settings={state.settings}
          gallery={state.gallery}
          onSubmitEnquiry={submitEnquiry}
          onOpenAdminLogin={() => setLoginModalOpen(true)}
        />
      ) : (
        <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1F3A] text-white border-r border-white/10">
            <div className="h-16 px-5 flex items-center border-b border-white/10">
              <BrandLogo variant="light" size="sm" />
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSelect(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#0B1F3A] font-bold'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      <span className="whitespace-nowrap">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={`text-xs font-mono font-bold ${
                          active ? 'text-[#0B1F3A]' : 'text-[#E5C158]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-white/10 space-y-2">
              <a
                href="/sm-construction-project.zip"
                download="sm-construction-project.zip"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/10 text-[#E5C158] hover:bg-white/15 transition-colors"
              >
                <FileArchive className="w-4 h-4 shrink-0" />
                <span>{t.downloadZip}</span>
              </a>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>{lang === 'hi' ? 'सेटिंग्स एवं बैकअप' : 'Settings & Backup'}</span>
              </button>
              <button
                type="button"
                onClick={logoutAdmin}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </button>
            </div>
          </aside>

          {/* Main Content Wrapper */}
          <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-16 lg:pb-0">
            {/* Top Bar (Compact 56px on mobile, 64px on desktop) */}
            <header className="sticky top-0 z-30 bg-[#0B1F3A] lg:bg-white text-white lg:text-[#0B1F3A] border-b border-white/10 lg:border-slate-200 h-14 lg:h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="lg:hidden">
                  <BrandLogo variant="light" size="sm" />
                </div>
                <div className="hidden lg:block text-sm font-semibold text-slate-600 truncate">
                  {state.settings.companyName} / {navItems.find((n) => n.id === activeTab)?.label}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 lg:border-slate-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10 lg:hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <Languages className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
                </button>
                <div className="hidden sm:block">
                  <PWAInstallButton label={t.installApp} compact />
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  aria-label="Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] lg:bg-slate-100 lg:text-[#0B1F3A] px-3 py-1.5 text-xs font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.logout}</span>
                </button>
              </div>
            </header>

            {/* Active Workspace View */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
              {activeTab === 'dashboard' && (
                <DashboardView state={state} lang={lang} onNavigate={handleTabSelect} />
              )}
              {activeTab === 'customers' && (
                <CustomersView
                  state={state}
                  lang={lang}
                  onAddCustomer={addCustomer}
                  onUpdateCustomer={updateCustomer}
                  onDeleteCustomer={deleteCustomer}
                />
              )}
              {activeTab === 'projects' && (
                <ProjectsView
                  state={state}
                  lang={lang}
                  onAddProject={addProject}
                  onUpdateProject={updateProject}
                  onDeleteProject={deleteProject}
                  onAddProgressUpdate={addProjectUpdate}
                />
              )}
              {activeTab === 'estimates' && (
                <EstimatesView
                  state={state}
                  lang={lang}
                  onSaveEstimate={saveEstimate}
                  onDeleteEstimate={deleteEstimate}
                />
              )}
              {activeTab === 'finances' && (
                <FinancesView
                  state={state}
                  lang={lang}
                  onAddTransaction={addTransaction}
                  onDeleteTransaction={deleteTransaction}
                />
              )}
              {activeTab === 'labour' && (
                <LabourView
                  state={state}
                  lang={lang}
                  onAddWorker={addWorker}
                  onDeleteWorker={deleteWorker}
                  onMarkAttendance={markAttendance}
                  onAddLabourPayment={addLabourPayment}
                />
              )}
              {activeTab === 'materials' && (
                <MaterialsView
                  state={state}
                  lang={lang}
                  onAddMaterial={addMaterial}
                  onDeleteMaterial={deleteMaterial}
                  onRecordEntry={recordMaterialEntry}
                />
              )}
              {activeTab === 'gallery' && (
                <GalleryView
                  state={state}
                  lang={lang}
                  onAddPhoto={addGalleryPhoto}
                  onDeletePhoto={deleteGalleryPhoto}
                />
              )}
              {activeTab === 'enquiries' && (
                <EnquiriesView
                  state={state}
                  lang={lang}
                  onUpdateStatus={updateEnquiryStatus}
                  onConvertToCustomer={convertEnquiryToCustomer}
                  onDeleteEnquiry={deleteEnquiry}
                />
              )}
            </main>
          </div>

          {/* Mobile Fixed Bottom Thumb Navigation Bar (56px height, total sticky < 15% viewport) */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-14 pb-safe">
            {[
              { id: 'dashboard' as NavTab, label: lang === 'hi' ? 'होम' : 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
              { id: 'projects' as NavTab, label: lang === 'hi' ? 'प्रोजेक्ट' : 'Projects', icon: <Building2 className="w-5 h-5" /> },
              { id: 'estimates' as NavTab, label: lang === 'hi' ? 'अनुमान' : 'Quote', icon: <Calculator className="w-5 h-5" /> },
              { id: 'finances' as NavTab, label: lang === 'hi' ? 'खाता' : 'Finance', icon: <IndianRupee className="w-5 h-5" /> },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabSelect(item.id)}
                  className={`flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                    active ? 'text-[#0B1F3A]' : 'text-slate-500'
                  }`}
                >
                  <span className={active ? 'text-[#D4AF37]' : ''}>{item.icon}</span>
                  <span className="mt-0.5 truncate max-w-[60px]">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex flex-col items-center justify-center text-[10px] font-semibold text-slate-600 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
              <span className="mt-0.5">{lang === 'hi' ? 'अन्य' : 'More'}</span>
            </button>
          </nav>

          {/* Mobile More Sheet */}
          {mobileMenuOpen && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/55 flex items-end">
              <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 pb-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                    {lang === 'hi' ? 'सभी विभाग' : 'All Modules'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg text-slate-500 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabSelect(item.id)}
                      className={`flex items-center gap-2.5 rounded-xl p-3 text-xs font-bold border text-left cursor-pointer min-h-[46px] ${
                        activeTab === item.id
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                          : 'bg-slate-50 text-[#0B1F3A] border-slate-200'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <PWAInstallButton label={t.installApp} />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logoutAdmin();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.logout}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <AdminLoginModal
        isOpen={loginModalOpen}
        lang={lang}
        defaultEmail={state.settings.adminEmail}
        onClose={() => setLoginModalOpen(false)}
        onLogin={loginAdmin}
      />

      <SettingsModal
        isOpen={settingsOpen}
        lang={lang}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onResetSample={resetToSampleData}
        onImportBackup={importBackupJson}
      />

      <OfflineIndicator />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#0B1F3A] border border-[#D4AF37]/50'
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}
