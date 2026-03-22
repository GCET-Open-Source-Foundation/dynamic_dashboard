import React, { useState, useEffect } from 'react';
import { Home, Clock, LayoutDashboard, LogOut } from 'lucide-react';
import { HodHome, LeadHome, FacultyHome } from './HomeViews';
import { HodHistory, LeadHistory, FacultyHistory } from './HistoryViews';

export default function App() {
  const [role, setRole] = useState('hod'); 
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    fetch('/api/getuser')
      .then(r => {
        if (!r.ok) {
          window.location.href = '/login';
          throw new Error('Unauthorized');
        }
        return r.json();
      })
      .then(data => { if(data.role) setRole(data.role) })
      .catch(err => console.error(err));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const renderHomeNav = () => {
    switch(role) {
      case 'hod': return <HodHome />;
      case 'lead': return <LeadHome />;
      case 'faculty': return <FacultyHome />;
      default: return null;
    }
  };

  const renderHistoryNav = () => {
    switch(role) {
      case 'hod': return <HodHistory />;
      case 'lead': return <LeadHistory />;
      case 'faculty': return <FacultyHistory />;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-primary-500 selection:text-white">
      {/* Sidebar Navigation */}
      <div className="w-64 border-r border-zinc-800 bg-zinc-900/50 flex flex-col">
        <div className="p-6 flex items-center space-x-3 mb-2">
          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-lg shadow-white/5">
            <LayoutDashboard className="w-5 h-5 text-zinc-900" />
          </div>
          <span className="font-bold text-lg tracking-tight">Portal</span>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 pt-2">
          <button 
            onClick={() => setActiveTab('home')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'home' ? 'bg-primary-500/10 text-primary-400' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
          >
            <Home className="w-[18px] h-[18px]" />
            <span>Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'history' ? 'bg-primary-500/10 text-primary-400' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
          >
            <Clock className="w-[18px] h-[18px]" />
            <span>History</span>
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-800">
           <button onClick={handleLogout} className="flex items-center space-x-3 px-3 py-2.5 w-full text-sm font-medium text-zinc-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10">
             <LogOut className="w-[18px] h-[18px]" />
             <span>Sign Out</span>
           </button>
        </div>
      </div>

      {/* Main Feature Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950">
        <header className="h-16 border-b border-zinc-800 bg-zinc-900/20 backdrop-blur-sm flex items-center px-10 sticky top-0 z-10">
          <h2 className="text-lg font-semibold tracking-tight text-white capitalize">{activeTab === 'home' ? 'Dashboard Overview' : 'Activity History'}</h2>
        </header>
        <main className="flex-1 overflow-auto p-10">
          <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
            {activeTab === 'home' ? renderHomeNav() : renderHistoryNav()}
          </div>
        </main>
      </div>
    </div>
  );
}
