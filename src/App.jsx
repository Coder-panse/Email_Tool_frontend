import { useState, useEffect } from 'react'
import FileUpload from './components/FileUpload'
import TemplateManager from './components/TemplateManager'
import Login from './components/Login'
import Signup from './components/Signup'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authView, setAuthView] = useState('login') // 'login' or 'signup'
  const [currentView, setCurrentView] = useState('upload') // 'upload' or 'templates'
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      setIsAuthenticated(true)
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLoginSuccess = () => {
    const savedUser = localStorage.getItem('user')
    setUser(JSON.parse(savedUser))
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
    setUser(null)
  }

  const handleFileUpload = (file) => {
    console.log("Excel file successfully grabbed:", file)
    // TODO: Extract emails from the Excel sheet
  }

  if (!isAuthenticated) {
    return (
      <div className='min-h-screen w-full flex flex-col justify-center items-center bg-[#F9FAFB] p-4 sm:p-8'>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-display font-black text-3xl text-slate-800 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600">TechiWeb</span>
        </div>
        
        {authView === 'login' ? (
          <Login onToggleView={setAuthView} onLoginSuccess={handleLoginSuccess} />
        ) : (
          <Signup onToggleView={setAuthView} onLoginSuccess={handleLoginSuccess} />
        )}
      </div>
    )
  }

  return (
    <div className='min-h-screen w-full flex flex-col pt-8 pb-12 px-4 sm:px-8 md:px-16 lg:px-24 xl:px-32 bg-[#F9FAFB] text-slate-900 transition-colors'>
      
      {/* Top Navigation Bar Component */}
      <div className="w-full mx-auto mb-8 md:mb-12">
         <div className="flex flex-col sm:flex-row gap-5 items-center justify-between">
            {/* Logo / Brand */}
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
               </div>
               <span className="font-display font-extrabold text-xl text-slate-800 tracking-tight line-clamp-1">TechiWeb</span>
            </div>

            {/* Segmented Navigation */}
            <div className="flex items-center p-1.5 bg-slate-200/80 rounded-xl w-full sm:w-auto shadow-inner border border-slate-200/50">
               <button 
                  onClick={() => setCurrentView('upload')}
                  className={`flex-1 sm:px-10 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${currentView === 'upload' ? 'bg-white text-blue-700 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-800'}`}
               >
                  Upload
               </button>
               <button 
                  onClick={() => setCurrentView('templates')}
                  className={`flex-1 sm:px-10 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${currentView === 'templates' ? 'bg-white text-blue-700 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-800'}`}
               >
                  Templates
               </button>
            </div>

            {/* User Profile / Logout */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-800">{user?.name}</span>
                <span className="text-xs text-slate-500">{user?.email}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 border border-transparent hover:border-red-100"
                title="Logout"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
         </div>
      </div>

      <div className="w-full flex-grow flex flex-col mt-4 md:mt-8">
        
        {/* Dynamic Header Section */}
        <div className="text-center space-y-5 mb-12 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-slate-900 tracking-tight animate-fade-in-up">
            {currentView === 'upload' ? 'Reach your audience instantly' : 'Craft the perfect message'}
          </h1>
          
          <p className="text-base md:text-xl text-slate-500 leading-relaxed pt-2">
            {currentView === 'upload' 
              ? 'Upload your contact list as an Excel sheet to seamlessly extract emails and dispatch your bulk campaign in seconds.'
              : 'Create and manage highly personalized email templates to consistently engage with your contacts at scale.'}
          </p>
        </div>

        {/* Active View Component */}
        <div className="w-full flex-grow flex flex-col justify-center">
          {currentView === 'upload' ? (
            <FileUpload onFileUpload={handleFileUpload} />
          ) : (
            <TemplateManager />
          )}
        </div>
        
      </div>
    </div>
  )
}

export default App
