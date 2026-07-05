import { useState } from 'react';
import { trpc } from './trpc.js';
import { AuthScreen } from './components/AuthScreen.js';
import { HomeScreen } from './components/HomeScreen.js';
import { AssetsScreen } from './components/AssetsScreen.js';
import { GoalsScreen } from './components/GoalsScreen.js';
import { AnalyticsScreen } from './components/AnalyticsScreen.js';
import { AssistantScreen } from './components/AssistantScreen.js';
import { AddMenu } from './components/AddMenu.js';
import { AddAssetModal } from './components/AddAssetModal.js';

type Tab = 'home' | 'assets' | 'goals' | 'analytics' | 'assistant';

interface AppProps {
  token: string | null;
  setToken: (t: string | null) => void;
}

export default function App({ token, setToken }: AppProps) {
  const [tab, setTab] = useState<Tab>('home');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddAsset, setShowAddAsset] = useState(false);

  const utils = trpc.useUtils();

  if (!token) {
    return <AuthScreen onAuth={(t) => { localStorage.setItem('atlas_token', t); setToken(t); }} />;
  }

  return (
    <>
      {tab === 'home' && <HomeScreen />}
      {tab === 'assets' && <AssetsScreen />}
      {tab === 'goals' && <GoalsScreen />}
      {tab === 'analytics' && <AnalyticsScreen />}
      {tab === 'assistant' && <AssistantScreen />}

      <button className="fab" onClick={() => setShowAddMenu(!showAddMenu)} aria-label="إضافة">
        +
      </button>

      {showAddMenu && (
        <AddMenu
          onClose={() => setShowAddMenu(false)}
          onAddAsset={() => { setShowAddMenu(false); setShowAddAsset(true); }}
        />
      )}

      {showAddAsset && (
        <AddAssetModal
          onClose={() => setShowAddAsset(false)}
          onSuccess={() => {
            setShowAddAsset(false);
            void utils.home.getDashboard.invalidate();
            void utils.assets.list.invalidate();
          }}
        />
      )}

      <nav className="bottom-nav">
        <button className={`nav-item ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
          <span>🏠</span><span>الرئيسية</span>
        </button>
        <button className={`nav-item ${tab === 'assets' ? 'active' : ''}`} onClick={() => setTab('assets')}>
          <span>💼</span><span>الأصول</span>
        </button>
        <button className={`nav-item ${tab === 'goals' ? 'active' : ''}`} onClick={() => setTab('goals')}>
          <span>🎯</span><span>الأهداف</span>
        </button>
        <button className={`nav-item ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
          <span>📊</span><span>التحليلات</span>
        </button>
        <button className={`nav-item ${tab === 'assistant' ? 'active' : ''}`} onClick={() => setTab('assistant')}>
          <span>🤖</span><span>المساعد</span>
        </button>
      </nav>
    </>
  );
}
