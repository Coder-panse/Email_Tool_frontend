import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';

const FileUpload = ({ onFileUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [isSending, setIsSending] = useState(false);
  
  const fileInputRef = useRef(null);

  // Fetch available templates
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('https://email-tool-backend.vercel.app/api/templates', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTemplates(data);
      })
      .catch(err => console.error('Failed to load templates', err));
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileAnalysis(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileAnalysis(e.target.files[0]);
    }
  };

  const handleFileAnalysis = (file) => {
    setFileName(file.name);
    setStatusMessage({ type: '', text: '' });

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        
        // Map contacts heuristically, keeping all original data
        const mappedContacts = data.map(row => ({
          ...row,
          Name: row.Name || row.name || row['First Name'] || row.Firstname || 'There',
          Email: row.Email || row.email || row['Email Address'] || null,
          Template: row.Template || row.template || row.TEMPLATE || null
        })).filter(c => c.Email); // Drop invalid rows

        setContacts(mappedContacts);
        setStatusMessage({ type: 'success', text: `Successfully extracted ${mappedContacts.length} valid email contacts.` });

        if (onFileUpload) onFileUpload(file);
      } catch (err) {
        console.error(err);
        setStatusMessage({ type: 'error', text: 'Failed to process Excel file. Double-check the formatting.' });
        setContacts([]);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleContainerClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDispatch = async () => {
    if (contacts.length === 0) return alert('No loaded contacts');
    
    setIsSending(true);
    setStatusMessage({ type: 'info', text: `Dispatching emails to ${contacts.length} recipients...` });

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('https://email-tool-backend.vercel.app/api/emails/send', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          contacts
        })
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMessage({ 
          type: 'success', 
          text: `Success: Sent ${data.stats.successful} emails. (Failed: ${data.stats.failed})` 
        });
        setContacts([]);
        setFileName('');
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Dispatch Failed' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Server error during dispatch.' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div 
        className={`relative flex flex-col items-center justify-center w-full max-w-2xl h-[320px] rounded-3xl transition-all duration-300 ease-in-out cursor-pointer overflow-hidden ${
          isDragging 
            ? 'bg-[#151515] border-2 border-blue-500 shadow-lg' 
            : 'bg-black border border-slate-800 hover:bg-[#111111] hover:border-slate-600 shadow-md'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleContainerClick}
      >
        
        <div className="flex flex-col items-center justify-center p-6 text-center z-10 w-full">
          <div className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-blue-500/20 text-blue-400' : 'bg-[#222222] text-slate-300'}`}>
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          
          <h3 className="mb-2 text-base font-medium text-white">
            {isDragging ? 'Drop your Excel file here' : 'Click to upload or drag and drop'}
          </h3>
          
          <p className="text-sm text-slate-400 mb-6 font-normal">
            Supported formats: .xlsx, .xls, .csv
          </p>
          
          {fileName && (
            <div className="mt-2 flex items-center justify-center gap-2 px-4 py-2 bg-[#222222] rounded-lg text-slate-200 text-sm border border-slate-800 focus:outline-[1px]">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium truncate max-w-[250px] text-emerald-400">{fileName}</span>
            </div>
          )}
        </div>
        
        {/* Hidden File Input */}
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          onChange={handleChange}
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        />
      </div>

      {/* Campaign Dispatcher Options */}
      <div className={`w-full max-w-2xl mt-6 transition-all duration-300 ${contacts.length > 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none hidden'}`}>
         
         <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 text-lg">Send Campaign</h3>
            
            <div className="space-y-4">
               <button 
                  onClick={handleDispatch}
                  disabled={isSending}
                  className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-md transition-colors flex items-center justify-center gap-2 ${isSending ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
               >
                  {isSending ? (
                     <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Dispatching {contacts.length} emails...
                     </>
                  ) : (
                     <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Dispatch Bulk Email
                     </>
                  )}
               </button>
            </div>
         </div>

      </div>
      
      {/* Alert Messages */}
      {statusMessage.text && (
         <div className={`mt-5 max-w-2xl w-full px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm ${
            statusMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 
            statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
            'bg-blue-50 text-blue-700 border border-blue-200'
         }`}>
            {statusMessage.type === 'error' && (
               <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            )}
            {statusMessage.type === 'success' && (
               <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            )}
            {statusMessage.text}
         </div>
      )}

    </div>
  );
};

export default FileUpload;
