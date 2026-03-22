import React, { useState } from 'react';
import { X, Plus, Trash2, Copy, AlignLeft, CheckSquare, CircleDot, Calendar, ArrowUp, ArrowDown, Save, Users, CheckCircle2 } from 'lucide-react';

export function FormBuilder({ onClose, members }) {
  const [title, setTitle] = useState('Untitled Premium Form');
  const [description, setDescription] = useState('');
  const [activeTab, setActiveTab] = useState('build'); // build | assign
  const [questions, setQuestions] = useState([
    { id: '1', type: 'short_text', title: 'What is your primary objective?', required: true, options: [] },
    { id: '2', type: 'multiple_choice', title: 'Select your department', required: false, options: ['Computer Science', 'Data Science', 'AI/ML'] }
  ]);
  const [assignees, setAssignees] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const addQuestion = () => {
    setQuestions([...questions, {
      id: Date.now().toString(),
      type: 'short_text',
      title: 'New Question',
      required: false,
      options: ['Option 1']
    }]);
  };

  const updateQuestion = (id, key, value) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [key]: value } : q));
  };

  const removeQuestion = (id) => setQuestions(questions.filter(q => q.id !== id));
  
  const moveQuestion = (index, dir) => {
    if (index + dir < 0 || index + dir >= questions.length) return;
    const newQ = [...questions];
    [newQ[index], newQ[index + dir]] = [newQ[index + dir], newQ[index]];
    setQuestions(newQ);
  };

  const updateOption = (qId, optIdx, val) => {
    setQuestions(questions.map(q => {
      if (q.id === qId) {
        const newOpts = [...q.options];
        newOpts[optIdx] = val;
        return { ...q, options: newOpts };
      }
      return q;
    }));
  };

  const addOption = (qId) => {
    setQuestions(questions.map(q => q.id === qId ? { ...q, options: [...q.options, `Option ${q.options.length + 1}`] } : q));
  };

  const removeOption = (qId, optIdx) => {
    setQuestions(questions.map(q => {
      if (q.id === qId) {
        return { ...q, options: q.options.filter((_, i) => i !== optIdx) };
      }
      return q;
    }));
  };

  const handleSubmit = async () => {
    if(assignees.length === 0) {
      alert("Please assign to at least 1 faculty member on the Assign tab.");
      setActiveTab('assign');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, fields: questions, assignees })
      });
      if (!response.ok) {
        const errorData = await response.json();
        alert('Deployment Failed: ' + (errorData.error || response.statusText));
        setSubmitting(false);
        return;
      }
      onClose();
    } catch(err) {
      alert('Network Error during deployment');
    }
    setSubmitting(false);
  };

  const toggleAssignee = (m) => {
    setAssignees(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950/90 backdrop-blur-xl flex flex-col overflow-hidden animate-in fade-in duration-300">
      {/* Top Navigation */}
      <div className="h-16 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-4">
          <button onClick={onClose} className="p-2 mr-2 hover:bg-zinc-800 rounded-full transition-colors group">
            <X className="w-5 h-5 text-zinc-400 group-hover:text-white" />
          </button>
          <div className="h-6 w-px bg-zinc-800"></div>
          <input 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            className="bg-transparent text-lg font-bold text-white outline-none w-64 md:w-96 focus:border-b border-zinc-700 pb-0.5"
            placeholder="Form Title"
          />
        </div>
        
        <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800 shadow-inner">
          <button onClick={() => setActiveTab('build')} className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'build' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Builder</button>
          <button onClick={() => setActiveTab('assign')} className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'assign' ? 'bg-primary-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Assign</button>
        </div>

        <div>
          <button onClick={handleSubmit} disabled={submitting} className="flex items-center space-x-2 bg-white hover:bg-zinc-200 text-black px-5 py-2 rounded-lg text-sm font-bold tracking-tight transition-all disabled:opacity-50">
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Deploying...' : 'Deploy Form'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          {activeTab === 'build' ? (
            <div className="space-y-6 pb-32">
              <div className="bg-zinc-900 border-l-4 border-l-primary-500 border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 bg-primary-500/10 text-primary-400 text-[10px] font-bold px-3 py-1 rounded-bl-lg">Header</div>
                <input value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-transparent text-3xl font-black text-white outline-none placeholder:text-zinc-700 tracking-tight mb-4" placeholder="Form Title" />
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-transparent text-zinc-400 outline-none placeholder:text-zinc-600 resize-none h-20" placeholder="Form description or instructions for faculty..." />
              </div>

              {questions.map((q, i) => (
                <div key={q.id} className="bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl transition-all hover:border-zinc-700 group flex">
                  {/* Left Grip Edge */}
                  <div className="w-2 bg-zinc-800 group-hover:bg-primary-500/50 transition-colors rounded-l-xl cursor-ns-resize flex flex-col items-center py-4"></div>
                  
                  <div className="flex-1 p-6">
                    <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-4 mb-6">
                      <input 
                        value={q.title} 
                        onChange={e => updateQuestion(q.id, 'title', e.target.value)}
                        className="flex-1 bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-lg font-medium text-white outline-none focus:border-primary-500 transition-colors placeholder:text-zinc-600"
                        placeholder="Type your question..."
                      />
                      <select 
                        value={q.type}
                        onChange={e => updateQuestion(q.id, 'type', e.target.value)}
                        className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-4 py-3 outline-none focus:ring-1 focus:ring-primary-500 appearance-none min-w-[200px]"
                      >
                        <option value="short_text">Short Answer</option>
                        <option value="long_text">Paragraph</option>
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="checkboxes">Checkboxes</option>
                        <option value="date">Date Picker</option>
                      </select>
                    </div>

                    <div className="pl-2">
                       {/* Render Type Options */}
                       {(q.type === 'short_text') && <div className="border-b border-dashed border-zinc-700 pb-2 text-zinc-500 text-sm w-1/2">Short answer text</div>}
                       {(q.type === 'long_text') && <div className="border-b border-dashed border-zinc-700 pb-6 text-zinc-500 text-sm w-3/4">Long answer text...</div>}
                       {(q.type === 'date') && <div className="border border-zinc-800 rounded-lg p-3 text-zinc-500 flex items-center space-x-3 w-48"><Calendar className="w-5 h-5"/><span>MM/DD/YYYY</span></div>}
                       
                       {(q.type === 'multiple_choice' || q.type === 'checkboxes') && (
                         <div className="space-y-3">
                           {q.options.map((opt, optIdx) => (
                             <div key={optIdx} className="flex items-center space-x-3 group/opt">
                               {q.type === 'multiple_choice' ? <CircleDot className="w-5 h-5 text-zinc-600" /> : <CheckSquare className="w-5 h-5 text-zinc-600" />}
                               <input value={opt} onChange={e => updateOption(q.id, optIdx, e.target.value)} className="bg-transparent border-b border-zinc-800 focus:border-primary-500 text-white outline-none flex-1 py-1" />
                               <button onClick={() => removeOption(q.id, optIdx)} className="opacity-0 group-hover/opt:opacity-100 text-zinc-500 hover:text-red-400 transition-all"><X className="w-4 h-4"/></button>
                             </div>
                           ))}
                           <div className="flex items-center space-x-3 pt-2">
                             {q.type === 'multiple_choice' ? <CircleDot className="w-5 h-5 text-zinc-800" /> : <CheckSquare className="w-5 h-5 text-zinc-800" />}
                             <button onClick={() => addOption(q.id)} className="text-sm font-medium text-primary-400 hover:text-primary-300">Add Option</button>
                           </div>
                         </div>
                       )}
                    </div>

                    {/* Bottom Controls */}
                    <div className="mt-8 pt-4 border-t border-zinc-800/60 flex items-center justify-end space-x-6">
                       <div className="flex items-center space-x-2 border-r border-zinc-800 pr-6">
                         <button onClick={() => moveQuestion(i, -1)} disabled={i === 0} className="p-1.5 text-zinc-500 hover:text-white disabled:opacity-30 rounded-md hover:bg-zinc-800"><ArrowUp className="w-4 h-4"/></button>
                         <button onClick={() => moveQuestion(i, 1)} disabled={i === questions.length - 1} className="p-1.5 text-zinc-500 hover:text-white disabled:opacity-30 rounded-md hover:bg-zinc-800"><ArrowDown className="w-4 h-4"/></button>
                       </div>
                       
                       <label className="flex items-center space-x-2 cursor-pointer">
                         <input type="checkbox" checked={q.required} onChange={e => updateQuestion(q.id, 'required', e.target.checked)} className="w-4 h-4 rounded appearance-none checked:bg-primary-500 border border-zinc-600 transition-colors align-middle" />
                         <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 select-none">Required</span>
                       </label>
                       
                       <div className="flex items-center space-x-2 pl-4 border-l border-zinc-800">
                         <button onClick={() => {
                           setQuestions([...questions, {...q, id: Date.now().toString()}]);
                         }} className="p-2 text-zinc-500 hover:text-white rounded-md hover:bg-zinc-800 tooltip relative" title="Duplicate">
                           <Copy className="w-4 h-4" />
                         </button>
                         <button onClick={() => removeQuestion(q.id)} className="p-2 text-zinc-500 hover:text-red-400 rounded-md hover:bg-zinc-800 tooltip relative" title="Delete">
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-center pt-4">
                <button onClick={addQuestion} className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-full p-4 shadow-xl shadow-zinc-900/50 transition-transform hover:scale-110 active:scale-95 border border-zinc-700">
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl animate-in slide-in-from-right-8 duration-300">
               <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-zinc-800/60">
                 <div className="bg-primary-500/20 p-3 rounded-xl text-primary-400"><Users className="w-6 h-6" /></div>
                 <div>
                   <h2 className="text-xl font-bold text-white">Select Targeted Faculty</h2>
                   <p className="text-zinc-400 text-sm">Choose which faculty members will receive this form assignment in their workspace.</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {members.map(m => (
                   <div key={m.id} onClick={() => toggleAssignee(m.name)} className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${assignees.includes(m.name) ? 'bg-primary-500/10 border-primary-500/50' : 'bg-zinc-950/50 border-zinc-800/50 hover:bg-zinc-800'}`}>
                     <div className="flex items-center space-x-4">
                       <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${assignees.includes(m.name) ? 'bg-primary-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                          {m.name.charAt(0).toUpperCase()}
                       </div>
                       <span className={`font-semibold ${assignees.includes(m.name) ? 'text-primary-400' : 'text-zinc-300'}`}>{m.name}</span>
                     </div>
                     {assignees.includes(m.name) && <CheckCircle2 className="w-6 h-6 text-primary-500" />}
                   </div>
                 ))}
                 {members.length === 0 && <p className="text-zinc-500 col-span-2 text-center py-8">No specific faculty detected in your group.</p>}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
