import React, { useState, useEffect } from 'react';

const API_URL = 'https://email-tool-backend.vercel.app/api/templates';

const TemplateManager = () => {
  const [templates, setTemplates] = useState([]);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [view, setView] = useState('list'); // 'list' or 'form'
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [templateToDeleteId, setTemplateToDeleteId] = useState(null);
  
  // Fetch templates from Backend on Load
  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(API_URL, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      setTemplates(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load templates:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id) => {
    setTemplateToDeleteId(id);
    setShowDeleteModal(true);
  };

  const executeDelete = async () => {
    if (!templateToDeleteId) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/${templateToDeleteId}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTemplates(templates.filter(t => t._id !== templateToDeleteId));
      setShowDeleteModal(false);
      setTemplateToDeleteId(null);
    } catch (err) {
      console.error("Failed to delete template:", err);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/${id}/default`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        fetchTemplates(); // Refresh list to update badges
      }
    } catch (err) {
      console.error("Failed to set default template:", err);
    }
  };

  const handleCreate = () => {
    setEditingTemplate({ _id: null, name: '', subject: '', body: '' });
    setView('form');
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setView('form');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (editingTemplate._id) {
        // Update database
        const res = await fetch(`${API_URL}/${editingTemplate._id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(editingTemplate)
        });
        const updated = await res.json();
        setTemplates(templates.map(t => t._id === editingTemplate._id ? updated : t));
      } else {
        // Append to database
        const { name, subject, body } = editingTemplate;
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ name, subject, body })
        });
        const created = await res.json();
        if (res.ok) {
           setTemplates([created, ...templates]);
        } else {
           console.error("Save failed:", created);
        }
      }
      setEditingTemplate(null);
      setView('list');
    } catch (err) {
      console.error("Failed to save template:", err);
    }
  };

  const handleCancel = () => {
    setEditingTemplate(null);
    setView('list');
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-black rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
      
      {/* List View */}
      {view === 'list' && (
        <div className="p-6 md:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-5 mb-6 gap-4">
            <div>
                <h2 className="text-xl font-semibold text-white">Email Templates</h2>
                <p className="text-sm text-slate-400 mt-1">Manage your saved email templates.</p>
            </div>
            <button 
              onClick={handleCreate}
              className="px-4 py-2.5 text-sm font-medium rounded-lg text-black bg-white hover:bg-slate-200 transition-colors shadow-sm flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Create New
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {isLoading ? (
               <div className="lg:col-span-2 text-center py-12">
                  <div className="w-8 h-8 border-4 border-slate-800 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-slate-400 text-sm">Loading templates...</p>
               </div>
            ) : templates.length === 0 ? (
              <div className="lg:col-span-2 text-center py-12 border-2 border-dashed border-slate-800 rounded-xl bg-[#0a0a0a]">
                <p className="text-slate-400 text-sm font-medium">No templates found.</p>
                <p className="text-slate-500 text-xs mt-1">Create one to get started.</p>
              </div>
            ) : (
              templates.map(template => (
                <div key={template._id} className={`p-5 bg-[#121212] border rounded-xl shadow-sm flex flex-col hover:border-slate-600 transition-colors h-full ${template.isDefault ? 'border-blue-500/50' : 'border-slate-800'}`}>
                  
                  <div className="flex flex-col mb-4">
                     <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-white text-lg truncate pr-2">{template.name}</h4>
                        {template.isDefault && (
                           <span className="px-2 py-0.5 rounded text-[10px] bg-blue-600 text-white font-bold uppercase tracking-wider shadow-sm">Default</span>
                        )}
                     </div>
                     <p className="text-sm text-slate-300 flex items-center">
                        <span className="font-semibold text-slate-400 border border-slate-700 bg-slate-800 px-2 py-0.5 rounded text-xs mr-2 uppercase tracking-wide">Subject</span> 
                        <span className="truncate">{template.subject}</span>
                     </p>
                  </div>
                  
                  <div className="text-sm text-slate-400 font-mono bg-[#0f0f0f] p-4 rounded-lg border border-slate-800 line-clamp-4 leading-relaxed shadow-inner h-[120px] overflow-hidden">
                    {template.body}
                  </div>

                  {/* Explicit Action Buttons */}
                  <div className="flex flex-wrap justify-end items-center gap-2 pt-4 mt-5 border-t border-slate-800/80">
                    {!template.isDefault && (
                      <button 
                        onClick={() => handleSetDefault(template._id)}
                        className="px-3 py-1.5 text-[10px] font-bold text-slate-400 bg-transparent border border-slate-700 rounded hover:bg-slate-800 hover:text-white transition-all uppercase tracking-tight"
                      >
                        Set as Default
                      </button>
                    )}
                    <button 
                      onClick={() => handleEdit(template)}
                      className="px-4 py-2 text-xs font-medium text-slate-300 bg-[#1e1e1e] border border-slate-700 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm flex items-center gap-2"
                    >
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(template._id)}
                      className="px-4 py-2 text-xs font-medium text-red-400 bg-[#1e1e1e] border border-slate-700 rounded-lg hover:bg-red-500/10 hover:border-red-500/30 transition-colors shadow-sm flex items-center gap-2"
                    >
                      <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Editor/Form View */}
      {view === 'form' && editingTemplate && (
        <form onSubmit={handleSave} className="p-6 md:p-8">
          <div className="flex items-center gap-4 border-b border-slate-800 pb-5 mb-8">
            <button 
              type="button" 
              onClick={handleCancel}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h2 className="text-xl font-semibold text-white">
              {editingTemplate._id ? 'Edit Template' : 'Create Template'}
            </h2>
          </div>

          <div className="space-y-6 max-w-3xl border border-slate-800/10">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Template Name</label>
              <input 
                required
                type="text" 
                value={editingTemplate.name}
                onChange={e => setEditingTemplate({...editingTemplate, name: e.target.value})}
                className="w-full px-4 py-3 bg-[#121212] border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:border-slate-500 transition-all text-white shadow-sm text-sm"
                placeholder="e.g. Cold Outreach"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Subject Line</label>
              <input 
                required
                type="text" 
                value={editingTemplate.subject}
                onChange={e => setEditingTemplate({...editingTemplate, subject: e.target.value})}
                className="w-full px-4 py-3 bg-[#121212] border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:border-slate-500 transition-all text-white shadow-sm text-sm"
                placeholder="Mail Subject Here"
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-300">Email Body</label>
                <span className="text-xs font-medium text-slate-400 bg-[#222] px-2 py-1 rounded border border-slate-800">Use {'{name}'} for variables</span>
              </div>
              <textarea 
                required
                rows={10}
                value={editingTemplate.body}
                onChange={e => setEditingTemplate({...editingTemplate, body: e.target.value})}
                className="w-full px-4 py-3 bg-[#121212] border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:border-slate-500 transition-all text-slate-300 shadow-sm text-sm resize-y font-mono leading-relaxed"
                placeholder="Hi {name},"
              />
            </div>
          </div>

          <div className="flex justify-end pt-6 mt-8 border-t border-slate-800 gap-3">
            <button 
              type="button" 
              onClick={handleCancel} 
              className="px-5 py-2.5 text-slate-300 bg-[#121212] border border-slate-700 hover:bg-[#1a1a1a] hover:text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-6 py-2.5 bg-white hover:bg-slate-200 text-black text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              Save Template
            </button>
          </div>
        </form>
      )}
      {/* Custom Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-[#121212] border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8">
            <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-6 mx-auto">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            
            <h3 className="text-xl font-bold text-white text-center mb-2">Delete Template?</h3>
            <p className="text-slate-400 text-center text-sm mb-8 leading-relaxed">
              This action cannot be undone. This template will be permanently removed from your account.
            </p>
            
            <div className="flex flex-col gap-3">
              <button 
                onClick={executeDelete}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg active:scale-[0.98]"
              >
                Yes, Delete Template
              </button>
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setTemplateToDeleteId(null);
                }}
                className="w-full py-3.5 bg-[#1e1e1e] border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold rounded-xl transition-colors active:scale-[0.98]"
              >
                No, Keep it
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TemplateManager;
