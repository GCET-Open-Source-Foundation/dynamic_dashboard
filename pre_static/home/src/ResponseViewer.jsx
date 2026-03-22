import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, User, Calendar as CalendarIcon, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';

export function ResponseViewer({ assignmentId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/view_response?id=${assignmentId}`)
      .then(r => r.json())
      .then(res => {
         if(res.error) throw new Error(res.error);
         setData(res);
         setLoading(false);
      })
      .catch(err => {
         setError(err.message);
         setLoading(false);
      });
  }, [assignmentId]);

  if (loading) return (
     <div className="fixed inset-0 z-[100] bg-zinc-950/90 backdrop-blur-xl flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
     </div>
  );

  if (error) return (
     <div className="fixed inset-0 z-[100] bg-zinc-950/90 backdrop-blur-xl flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
           <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20"><X className="w-8 h-8"/></div>
           <h3 className="text-xl font-bold text-white mb-2 tracking-tight">Access Denied</h3>
           <p className="text-zinc-400 mb-6">{error}</p>
           <button onClick={onClose} className="px-8 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg transition-colors border border-zinc-700 hover:border-zinc-600">Close Window</button>
        </div>
     </div>
  );

  if (!data) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950/90 backdrop-blur-xl flex flex-col overflow-y-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-md flex items-center justify-between px-6 py-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">{data.title}</h2>
          <div className="flex items-center space-x-4 mt-1.5">
             <span className="flex items-center text-xs font-medium text-zinc-400 bg-zinc-800/50 px-2 py-1 rounded-md border border-zinc-700/50"><User className="w-3 h-3 mr-1.5 text-blue-400"/> {data.faculty_email}</span>
             <span className="flex items-center text-xs font-medium text-zinc-400 bg-zinc-800/50 px-2 py-1 rounded-md border border-zinc-700/50"><CalendarIcon className="w-3 h-3 mr-1.5 text-primary-400"/> {format(new Date(data.completed_at), 'MMM dd, yyyy HH:mm')}</span>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-zinc-800 border border-transparent hover:border-zinc-700 rounded-full transition-colors group bg-zinc-900 shadow-xl">
          <X className="w-5 h-5 text-zinc-400 group-hover:text-white" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
          <div className="bg-zinc-900 border-l-4 border-l-green-500 border-y border-r border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 bg-green-500/10 text-green-500 text-[10px] font-bold px-3 py-1 rounded-bl-lg border-b border-l border-green-500/20 uppercase tracking-widest">Locked Record</div>
             <div className="flex items-center space-x-3 text-green-500 mb-4 mt-2">
                <CheckCircle2 className="w-6 h-6" />
                <span className="font-black text-xl tracking-tight text-white">Verified Submission</span>
             </div>
             <p className="text-zinc-400 text-sm whitespace-pre-wrap leading-relaxed max-w-2xl">{data.description}</p>
          </div>

          <div className="space-y-6">
             {data.fields && data.fields.map((f, i) => (
                <div key={f.id} className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-8 relative overflow-hidden hover:bg-zinc-900 transition-colors shadow-lg">
                   <div className="flex space-x-3 mb-6 items-start">
                      <span className="font-bold text-zinc-500 bg-zinc-950 p-1 rounded min-w-[28px] text-center border border-zinc-800">{i+1}</span>
                      <span className="font-medium text-zinc-200 text-lg leading-snug mt-1">{f.title}</span>
                   </div>
                   <div className="pl-10">
                      <div className="p-5 bg-zinc-950/80 rounded-xl border border-zinc-800/80 inline-block min-w-[60%] max-w-full shadow-inner">
                         {renderResponse(f, data.responses ? data.responses[f.id] : null)}
                      </div>
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function renderResponse(field, response) {
   if (response === undefined || response === null || response === '') return <span className="text-zinc-600 italic text-sm">No response submitted for this field.</span>;
   
   if (Array.isArray(response)) {
      if (response.length === 0) return <span className="text-zinc-600 italic text-sm">No response submitted for this field.</span>;
      return (
         <ul className="space-y-3">
            {response.map((val, idx) => (
               <li key={idx} className="flex items-start space-x-3 text-[15px] font-medium text-zinc-200">
                  <CheckSquare className="w-5 h-5 text-primary-500 mt-0.5 shrink-0"/>
                  <span>{val}</span>
               </li>
            ))}
         </ul>
      );
   }

   return <span className="text-[15px] font-medium text-zinc-200 whitespace-pre-wrap leading-relaxed">{response}</span>;
}
