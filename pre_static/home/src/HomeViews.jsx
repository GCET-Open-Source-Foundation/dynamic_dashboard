import React, { useState, useEffect } from 'react';
import { Users, FileText, Activity, PlusCircle, LayoutList, User, X } from 'lucide-react';
import { FormBuilder } from './FormBuilder.jsx';
import { FormFiller } from './FormFiller.jsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function HodHome() {
  const [stats, setStats] = useState({ forms: 0, faculty: 0, leads: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Forms Generated" value={loading ? "..." : stats.forms} icon={<FileText className="w-5 h-5 text-primary-400" />} />
        <StatCard title="Active Faculty Members" value={loading ? "..." : stats.faculty} icon={<Users className="w-5 h-5 text-blue-400" />} />
        <StatCard title="Group Leads Managing" value={loading ? "..." : stats.leads} icon={<Activity className="w-5 h-5 text-purple-400" />} />
      </div>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl">
        <h3 className="text-lg font-medium text-zinc-100 mb-2">Department Global Overview</h3>
        <p className="text-zinc-400 text-sm">Visualizing compliance and form completion rates across all groups.</p>
        <div className="mt-6 bg-zinc-950/50 rounded-xl border border-zinc-800/80 p-6 relative overflow-hidden shadow-inner">
          {stats.chartData && stats.chartData.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#27272a' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', color: '#fff', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                  <Bar dataKey="Completed" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Pending" fill="#eab308" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
             <div className="h-[300px] flex items-center justify-center">
                 <span className="text-zinc-500 font-medium tracking-widest text-sm uppercase">Insufficient Data for Analytics</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LeadHome() {
  const [members, setMembers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  useEffect(() => {
    fetch('/api/all_group_members')
      .then(r => r.json())
      .then(data => {
        if(Array.isArray(data)) setMembers(data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Faculty Group Administration</h3>
          <p className="text-zinc-400 text-sm mt-1">Manage and assign forms directly to your active faculty members.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all shadow-lg shadow-primary-500/20">
          <PlusCircle className="w-4 h-4" />
          <span>Create Advanced Form</span>
        </button>
      </div>

      <div>
        <h4 className="text-lg font-semibold tracking-tight text-white mb-4">Faculty Roster</h4>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="grid grid-cols-4 gap-4 p-4 border-b border-zinc-800/60 bg-zinc-950/50">
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest col-span-2">Member</div>
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Forms</div>
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">Status</div>
          </div>
          <div className="divide-y divide-zinc-800/60">
            {members.length === 0 ? (
               <div className="p-8 text-center text-zinc-500 font-medium tracking-widest uppercase text-sm">No faculty mapped to your group.</div>
            ) : members.map(member => (
              <div key={member.id} className="grid grid-cols-4 gap-4 p-5 hover:bg-zinc-800/30 transition-colors items-center group">
                <div className="col-span-2 flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-primary-400 font-bold group-hover:bg-primary-500/20 group-hover:scale-110 transition-all">
                    {member.name.charAt(0)}
                  </div>
                  <span className="font-medium text-zinc-200">{member.name}</span>
                </div>
                <div className="hidden sm:flex text-zinc-400 text-sm font-medium">{member.formCount}</div>
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                    member.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                    member.status === 'Pending Review' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                    'bg-zinc-800 text-zinc-500 border-zinc-700'
                  }`}>
                    {member.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <FormBuilder onClose={() => setIsModalOpen(false)} members={members} />
      )}
    </div>
  );
}

export function FacultyHome() {
  const [forms, setForms] = useState([]);
  const [activeForm, setActiveForm] = useState(null);

  const fetchForms = () => {
    fetch('/api/assigned_forms')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setForms(data);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchForms();
  }, []);

  if (activeForm) {
     return <FormFiller form={activeForm} onBack={() => setActiveForm(null)} onSubmitted={() => { setActiveForm(null); fetchForms(); }} />
  }

  const pendingForms = forms.filter(f => f.status === 'Pending');
  const completedForms = forms.filter(f => f.status === 'Completed');

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="bg-gradient-to-r from-primary-900/40 to-blue-900/40 border border-zinc-800 rounded-2xl p-8 relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Your Faculty Workspace</h2>
          <p className="text-zinc-300 text-sm max-w-md">You currently have {pendingForms.length} mandatory forms pending completion this semester.</p>
        </div>
        <div className="absolute right-0 top-0 -mr-16 -mt-16 opacity-10 blur-2xl pointer-events-none">
          <div className="w-64 h-64 bg-primary-500 rounded-full"></div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold tracking-tight text-white mb-4">Pending Forms Inbox</h3>
        {pendingForms.length === 0 ? (
           <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-xl shadow-inner text-center">
              <span className="text-zinc-500 font-medium tracking-widest uppercase text-sm">Inbox Zero Achieved</span>
           </div>
        ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
             {pendingForms.map(f => (
               <div key={f.assignment_id} onClick={() => setActiveForm(f)} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl hover:bg-zinc-800/80 hover:border-primary-500/50 transition-all cursor-pointer group shadow-xl hover:-translate-y-1">
                 <h4 className="font-semibold text-zinc-100 group-hover:text-primary-400 mb-2 truncate">{f.title}</h4>
                 <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500">Assigned {new Date(f.assigned_at).toLocaleDateString()}</span>
                    <span className="bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-md font-bold uppercase tracking-wider">Pending</span>
                 </div>
               </div>
             ))}
           </div>
        )}
      </div>

      {completedForms.length > 0 && (
         <div className="pt-8 border-t border-zinc-800/60">
           <h3 className="text-lg font-semibold tracking-tight text-white mb-4 opacity-50">Completed & Archived</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-50 hover:opacity-100 transition-opacity">
             {completedForms.map(f => (
               <div key={f.assignment_id} onClick={() => setActiveForm(f)} className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-xl cursor-pointer hover:bg-zinc-800/50 transition-colors">
                 <h4 className="font-medium text-zinc-300 truncate mb-2 line-through">{f.title}</h4>
                 <div className="text-xs text-zinc-500 flex items-center justify-between">
                    <span>Submitted {new Date(f.completed_at).toLocaleDateString()}</span>
                    <span className="text-green-500 font-bold uppercase">Done</span>
                 </div>
               </div>
             ))}
           </div>
         </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-2xl relative overflow-hidden group">
      <div className="flex items-center justify-between relative z-10">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 group-hover:text-zinc-300 transition-colors">{title}</h4>
        <div className="bg-zinc-800 p-2 rounded-lg">{icon}</div>
      </div>
      <div className="mt-4 text-3xl font-bold tracking-tight text-white relative z-10">{value}</div>
      
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </div>
  );
}
