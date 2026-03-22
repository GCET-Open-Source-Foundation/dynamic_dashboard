import React, { useState } from 'react';
import { ChevronLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export function FormFiller({ form, onBack, onSubmitted }) {
  const [responses, setResponses] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fields = form.fields || [];

  const handleUpdate = (qId, value) => {
    setResponses(prev => ({ ...prev, [qId]: value }));
  };

  const handleCheckbox = (qId, option, checked) => {
    setResponses(prev => {
       const existing = prev[qId] || [];
       if (checked) return { ...prev, [qId]: [...existing, option] };
       return { ...prev, [qId]: existing.filter(o => o !== option) };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Validate requirements
    for (let f of fields) {
       if (f.required) {
          const val = responses[f.id];
          if (val === undefined || val === '' || (Array.isArray(val) && val.length === 0)) {
             setError(`Question "${f.title}" is required.`);
             setSubmitting(false);
             return;
          }
       }
    }

    try {
      const res = await fetch('/api/submit_form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignment_id: form.assignment_id, responses })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to submit form');
      }
      onSubmitted();
    } catch (err) {
      setError(err.message);
    }
    setSubmitting(false);
  };

  if (form.status === 'Completed') {
     return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-10 text-center shadow-2xl">
           <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 className="w-8 h-8"/></div>
           <h2 className="text-2xl font-bold text-white tracking-tight mb-2">Form Completed</h2>
           <p className="text-zinc-400 mb-8">You submitted responses for "{form.title}" on {new Date(form.completed_at).toLocaleDateString()}</p>
           <button onClick={onBack} className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg transition-colors">Return to Dashboard</button>
        </div>
     )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 z-10 relative">
      <button onClick={onBack} className="flex items-center space-x-2 text-zinc-400 hover:text-white mb-6 group transition-colors">
         <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
         <span className="font-semibold">Back to Inbox</span>
      </button>

      <div className="bg-zinc-900/80 backdrop-blur-xl border-t-4 border-t-primary-500 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden max-w-3xl mx-auto">
         <div className="px-8 py-10 bg-zinc-950/50 border-b border-zinc-800/60">
            <h1 className="text-3xl font-black tracking-tight text-white mb-3">{form.title}</h1>
            <p className="text-zinc-400 text-sm whitespace-pre-wrap">{form.description}</p>
         </div>

         <form onSubmit={handleSubmit} className="px-8 py-8 space-y-10">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-in shake">
                 <AlertCircle className="w-5 h-5 shrink-0" />
                 <span className="font-medium text-sm">{error}</span>
              </div>
            )}

            {fields.map((f, i) => (
               <div key={f.id} className="space-y-4">
                  <div className="flex space-x-2">
                     <span className="font-bold text-zinc-200">{i + 1}.</span>
                     <span className="font-bold text-zinc-200">{f.title} {f.required && <span className="text-red-500 ml-1">*</span>}</span>
                  </div>
                  <div className="pl-6">
                     {f.type === 'short_text' && (
                        <input type="text" value={responses[f.id] || ''} onChange={e => handleUpdate(f.id, e.target.value)} className="w-full bg-zinc-950/50 border border-zinc-800 text-sm rounded-lg px-4 py-3 text-white outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all placeholder:text-zinc-700" placeholder="Your answer" />
                     )}
                     {f.type === 'long_text' && (
                        <textarea value={responses[f.id] || ''} onChange={e => handleUpdate(f.id, e.target.value)} className="w-full bg-zinc-950/50 border border-zinc-800 text-sm rounded-lg px-4 py-3 text-white outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all placeholder:text-zinc-700 resize-none h-32" placeholder="Your answer" />
                     )}
                     {f.type === 'date' && (
                        <input type="date" value={responses[f.id] || ''} onChange={e => handleUpdate(f.id, e.target.value)} className="bg-zinc-950/50 border border-zinc-800 text-sm rounded-lg px-4 py-3 text-white outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all" />
                     )}
                     {f.type === 'multiple_choice' && (
                        <div className="space-y-3">
                           {f.options.map(opt => (
                              <label key={opt} className="flex items-center space-x-3 cursor-pointer group w-fit">
                                 <input type="radio" required={f.required} name={f.id} value={opt} checked={responses[f.id] === opt} onChange={e => handleUpdate(f.id, e.target.value)} className="w-4 h-4 text-primary-500 bg-zinc-950 border-zinc-700 focus:ring-primary-600 focus:ring-offset-zinc-900 cursor-pointer" />
                                 <span className="text-zinc-300 group-hover:text-white transition-colors text-sm">{opt}</span>
                              </label>
                           ))}
                        </div>
                     )}
                     {f.type === 'checkboxes' && (
                        <div className="space-y-3">
                           {f.options.map(opt => (
                              <label key={opt} className="flex items-center space-x-3 cursor-pointer group w-fit">
                                 <input type="checkbox" checked={(responses[f.id] || []).includes(opt)} onChange={e => handleCheckbox(f.id, opt, e.target.checked)} className="w-4 h-4 rounded text-primary-500 bg-zinc-950 border-zinc-700 focus:ring-primary-600 focus:ring-offset-zinc-900 cursor-pointer" />
                                 <span className="text-zinc-300 group-hover:text-white transition-colors text-sm">{opt}</span>
                              </label>
                           ))}
                        </div>
                     )}
                  </div>
               </div>
            ))}
            
            <div className="pt-8 border-t border-zinc-800/60 flex items-center justify-end">
               <button type="submit" disabled={submitting} className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 px-8 rounded-xl shadow-xl shadow-primary-500/20 disabled:opacity-50 transition-all">
                  <span>{submitting ? 'Submitting...' : 'Submit Form Responses'}</span>
                  <Send className="w-4 h-4 ml-1" />
               </button>
            </div>
         </form>
      </div>
    </div>
  );
}
