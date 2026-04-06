import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BarChart3, Settings as SettingsIcon } from 'lucide-react';
import { Dashboard, Statistics, Settings, Login } from './pages';
import { AppData, Tab } from './types';
import { useMousePosition } from './hooks';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { recordsApi, settingsApi, authApi } from './api/client';
import clsx from 'clsx';

// Main App Content (requires auth)
function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [data, setData] = useState<AppData>({
    dailyRecords: [],
    settings: {
      dailyGoal: 7000,
      basicThreshold: 7000,
      premiumThreshold: 10000,
      basicReward: 20,
      premiumReward: 50,
      darkMode: false,
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const mousePosition = useMousePosition();
  const { user, isAuthenticated, refreshUser } = useAuth();

  // Load data from API
  useEffect(() => {
    if (!isAuthenticated) return;

    async function loadData() {
      try {
        setIsLoading(true);
        const [recordsRes, settingsRes] = await Promise.all([
          recordsApi.getAll(),
          settingsApi.get(),
        ]);

        setData({
          dailyRecords: recordsRes.records,
          settings: settingsRes.settings,
        });
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [isAuthenticated]);

  // Refresh user data when settings change
  const handleUpdate = async (newData: AppData) => {
    setData(newData);
    await refreshUser();
  };

  // Handle record update from statistics page
  const handleUpdateRecord = async (date: string, steps: number, weight?: number) => {
    try {
      // Save to API
      await recordsApi.saveRecord(date, { steps, weight });
      
      // Refresh data
      const [recordsRes] = await Promise.all([
        recordsApi.getAll(),
        refreshUser(),
      ]);
      
      setData(prev => ({
        ...prev,
        dailyRecords: recordsRes.records,
      }));
    } catch (error) {
      console.error('Failed to update record:', error);
      alert('保存失败，请重试');
    }
  };

  const handleNavigate = (tab: string) => {
    if (tab === 'statistics' || tab === 'settings' || tab === 'dashboard') {
      setActiveTab(tab as Tab);
    }
  };

  const NavButton = ({
    tab,
    icon: Icon,
    label,
  }: {
    tab: Tab;
    icon: typeof Home;
    label: string;
  }) => (
    <motion.button
      onClick={() => setActiveTab(tab)}
      className={clsx(
        'flex flex-col items-center gap-1 px-6 py-2.5 rounded-full transition-all duration-300',
        activeTab === tab
          ? 'nav-item-active'
          : 'nav-item'
      )}
      whileTap={{ scale: 0.95 }}
    >
      <Icon className="w-5 h-5" />
      {activeTab === tab && (
        <motion.span 
          className="text-[10px] font-medium"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
        </motion.span>
      )}
    </motion.button>
  );

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[#f5f5f7]">
      {/* Subtle background gradient */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(255,107,53,0.08) 0%, transparent 50%)',
        }}
      />

      {/* Mouse Following Glow */}
      <motion.div
        className="fixed w-[400px] h-[400px] rounded-full pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle, rgba(255,107,53,0.06) 0%, transparent 70%)',
          left: mousePosition.x - 200,
          top: mousePosition.y - 200,
        }}
        transition={{ type: 'spring', stiffness: 50, damping: 30 }}
      />

      {/* Main Content */}
      <main className="relative z-10 max-w-lg mx-auto px-4 pt-6 pb-28">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-10 h-10 border-3 border-[#f5f5f7] border-t-[#ff6b35] rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Dashboard data={data} onUpdate={handleUpdate} onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activeTab === 'statistics' && (
              <motion.div
                key="statistics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Statistics 
                  data={data} 
                  onUpdateRecord={handleUpdateRecord}
                  settings={data.settings}
                />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Settings data={data} onUpdate={handleUpdate} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Navigation - Dark Capsule Style */}
      <nav className="fixed bottom-6 left-0 right-0 z-50 safe-bottom flex justify-center px-4">
        <div className="nav-capsule flex items-center gap-1 px-2 py-2">
          <NavButton tab="dashboard" icon={Home} label="首页" />
          <NavButton tab="statistics" icon={BarChart3} label="统计" />
          <NavButton tab="settings" icon={SettingsIcon} label="设置" />
        </div>
      </nav>
    </div>
  );
}

// Root App with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
