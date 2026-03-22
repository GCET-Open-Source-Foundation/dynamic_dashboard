import React, { useState } from 'react';
import { Calendar, Filter, Search, Activity, User, FileImage, MousePointerClick } from 'lucide-react';
import { format, subMonths } from 'date-fns';
import { ResponseViewer } from './ResponseViewer.jsx';

function HistoryLayout({ title, description, isGlobal, isGroup }) {
  const defaultStartDate = format(subMonths(new Date(), 1), 'yyyy-MM-dd');
  const defaultEndDate = format(new Date(), 'yyyy-MM-dd');
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingAssignment, setViewingAssignment] = useState(null);

  React.useEffect(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(data => {
        if(Array.isArray(data)) setHistory(data);
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-2 border-b border-zinc-800/50">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
          <p className="text-sm text-zinc-400 mt-1.5">{description}</p>
        </div>
        
        <div className="flex flex-col space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Date Range Filter</label>
          <div className="flex items-center space-x-3 bg-zinc-900 border border-zinc-800 p-1.5 rounded-lg shadow-xl">
            <div className="flex items-center px-3 border-r border-zinc-800 space-x-2">
              <Calendar className="w-[18px] h-[18px] text-zinc-500" />
              <input 
                type="date" 
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="bg-transparent text-sm text-zinc-200 outline-none w-[120px] [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert cursor-pointer"
              />
            </div>
            <div className="flex items-center px-3 space-x-2">
              <span className="text-zinc-600 font-medium text-sm border-r border-zinc-800 pr-3">→</span>
              <input 
                type="date" 
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="bg-transparent text-sm pl-2 text-zinc-200 outline-none w-[120px] [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-zinc-800 bg-zinc-950/30 flex justify-between items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search audit logs..." 
              className="bg-zinc-900 border border-zinc-800 text-sm rounded-lg pl-9 pr-4 py-2 w-64 md:w-80 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-zinc-200 placeholder:text-zinc-500 transition-all shadow-inner"
            />
          </div>
          <button className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors bg-zinc-800 px-4 py-2 rounded-lg hover:bg-zinc-700">
            <Filter className="w-4 h-4" />
            <span>More Filters</span>
          </button>
        </div>
        
        <div className="divide-y divide-zinc-800/60 bg-zinc-900">
          {loading ? (
            <div className="p-8 text-center text-zinc-500 font-medium">Loading history...</div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 font-medium tracking-widest uppercase text-sm">
              0 History Events Found In Database
            </div>
          ) : (
            history.map((item, i) => {
              const isCompleted = item.type && item.type.startsWith('Completed by');
              
              return (
               <div key={i} onClick={() => isCompleted ? setViewingAssignment(item.id) : null} className={`p-5 flex items-start space-x-4 transition-colors ${isCompleted ? 'cursor-pointer hover:bg-zinc-800/60 group' : 'hover:bg-zinc-800/30'}`}>
                 <div className="mt-1">
                    {isGlobal ? <Activity className="w-5 h-5 text-blue-400" /> : 
                     isGroup ? <User className="w-5 h-5 text-purple-400" /> : 
                     <FileImage className="w-5 h-5 text-primary-400" />}
                 </div>
                 <div className="flex-1">
                   <p className="text-[15px] font-medium text-zinc-200 leading-snug group-hover:text-primary-400 transition-colors">
                     {item.title || "Form Event"}
                   </p>
                   <div className="flex items-center space-x-3 mt-2">
                     <span className="text-xs text-zinc-500 font-medium">
                       {item.date ? format(new Date(item.date), 'MMM dd, yyyy · HH:mm') : "Recently"}
                     </span>
                     <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${isCompleted ? 'bg-green-500/10 text-green-400 border-green-500/20' : (isGlobal ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-zinc-800 text-zinc-400 border-zinc-700')}`}>
                       {item.type || 'System Event'}
                     </span>
                     {isCompleted && (
                        <span className="opacity-0 group-hover:opacity-100 flex items-center text-[10px] uppercase font-bold tracking-wider text-primary-500 transition-opacity ml-auto pl-4">
                          <MousePointerClick className="w-3 h-3 mr-1"/> View Response
                        </span>
                     )}
                   </div>
                 </div>
               </div>
              );
            })
          )}
        </div>
      </div>
      
      {viewingAssignment && <ResponseViewer assignmentId={viewingAssignment} onClose={() => setViewingAssignment(null)} />}
    </div>
  );
}

export function HodHistory() {
  return <HistoryLayout title="Global Action Ledger" description="Immutable audit log of all events across the entire department." isGlobal />;
}

export function LeadHistory() {
  return <HistoryLayout title="Faculty Group History" description="Audit log of form assignments and submissions by your group." isGroup />;
}

export function FacultyHistory() {
  return <HistoryLayout title="Personal Submissions" description="Your timeline of assigned and completed tasks." />;
}
