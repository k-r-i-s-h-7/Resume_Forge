import React, { useState, useEffect } from 'react';
import { 
  User, Calendar, Clock, Upload, FileText, X, Check, 
  Play, Shield, ChevronRight, Eye, RefreshCw, AlertCircle ,Zap
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import { StaticWavyBackground } from '@/components/StaticWavy';

interface SessionSetupProps {
  serverUrl?: string;
}

const SessionSetup: React.FC<SessionSetupProps> = ({
  serverUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
}) => {
  const [sessionStartTime] = useState(new Date());
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState("Initializing session...");
  const [isCreatingSession, setIsCreatingSession] = useState(true);
  const [remainingSessions, setRemainingSessions] = useState(0);
  const [prev_resume, setPreviousResume] = useState<string | null>(null);
  const [showPrev, setShowPrev] = useState(false);

  const navigate = useNavigate();
  const { user } = useAuth();

  // Create session on component mount
  useEffect(() => {
    createSession();
    GetPreviousresume();
  }, []);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setStatus("Creating secure session environment...");

      const userId = user?.id ?? "";
      const formData = new FormData();
      formData.append('user_id', userId);
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      const response = await fetch(`${serverUrl}/create_session`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.session_id);
        setStatus("Ready to configure");
        setRemainingSessions(data.remaining);
      } else {
        setStatus(`Failed to create session: ${response.status}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      setStatus("Connection error. Please refresh.");
    } finally {
      setIsCreatingSession(false);
    }
  };

  const GetPreviousresume = async () => {
    try {
      const { data, error } = await supabase
        .from("resumes")
        .select("resume_text")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      setPreviousResume(data?.[0]?.resume_text ?? null);
    } catch (error) {
      console.log("Error fetching previous resume", error);
    }
  };

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const MAX_SIZE = 30 * 1024 * 1024;
      if (file.size > MAX_SIZE) {
        setStatus("File too large (Max 30MB)");
        return;
      }
      setResumeFile(file);
      uploadResume(file);
    } else if (file) {
      setStatus("Please select a valid PDF file");
    }
  };

  const sendPrevResume = async () => {
    if (!prev_resume || !sessionId) return;
    setIsUploadingResume(true);
    try {
      setStatus("Processing previous resume...");
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('resume_text', prev_resume);
      
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      const response = await fetch(`${serverUrl}/use_resume`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: formData,
      });

      if (response.ok) {
        setResumeUploaded(true);
        // Create a dummy file object for UI display
        setResumeFile(new File([], "Previous Resume.pdf", { type: "application/pdf" }));
        setStatus("Resume attached successfully");
      } else {
        setStatus("Failed to attach resume");
      }
    } catch (error) {
      setStatus("Error attaching resume");
    } finally {
      setIsUploadingResume(false);
    }
  };

  const uploadResume = async (file: File) => {
    if (!sessionId) return;
    setIsUploadingResume(true);
    try {
      setStatus("Analyzing resume...");
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('resume', file);

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      const response = await fetch(`${serverUrl}/upload_resume`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: formData,
      });

      if (response.ok) {
        setResumeUploaded(true);
        setStatus("Resume uploaded successfully");
      } else {
        setStatus("Upload failed. Please try again.");
        setResumeFile(null);
      }
    } catch (error) {
      setStatus("Upload error");
      setResumeFile(null);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const uploadJobDescription = async (description: string) => {
    if (!sessionId || !description.trim()) return;
    try {
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('job_desc', description.trim());
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      await fetch(`${serverUrl}/upload_desc`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: formData,
      });
    } catch (error) {
      console.error('Error uploading JD:', error);
    }
  };

  const removeResume = () => {
    setResumeFile(null);
    setResumeUploaded(false);
    setStatus("Ready to configure");
  };

  const startInterview = async () => {
    if (!sessionId) return;
    try {
      setStatus("Launching interview environment...");
      if (jobDescription.trim()) {
        await uploadJobDescription(jobDescription);
      }
      navigate("/interview", {
        state: {
          sessionId,
          serverUrl,
          hasResume: resumeUploaded,
          hasJobDescription: jobDescription.trim().length > 0
        }
      });
    } catch (error) {
      setStatus("Initialization error");
    }
  };

  // --- Components ---

  const LoadingOverlay = () => (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white/80 p-8 rounded-2xl shadow-2xl border border-blue-100 flex flex-col items-center max-w-sm w-full">
        <div className="relative w-16 h-16 mb-4">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Setting Up</h3>
        <p className="text-slate-500 text-center text-sm">{status}</p>
      </div>
    </div>
  );

  const PreviousResumeModal = () => (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white/80 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
          <div className="flex items-center gap-2 text-slate-700">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold">Archived Resume</h3>
          </div>
          <button onClick={() => setShowPrev(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto font-mono text-sm leading-relaxed text-slate-600 bg-slate-50">
          {prev_resume}
        </div>
        <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-white/80 rounded-b-2xl">
          <button 
            onClick={() => setShowPrev(false)}
            className="px-4 py-2 text-slate-600 hover:bg-slate-50 font-medium rounded-lg transition-colors"
          >
            Close
          </button>
          <button 
            onClick={() => { setShowPrev(false); sendPrevResume(); }}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Check className="w-4 h-4" /> Use This Resume
          </button>
        </div>
      </div>
    </div>
  );

  if (isCreatingSession || !sessionId) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center space-y-4 animate-pulse">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-slate-500 font-medium">{status}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-x-hidden font-sans text-slate-900">
      {/* Background Decor */}
      <StaticWavyBackground
          backgroundFill='rgb(242 251 255)'
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        noiseOffset={3} // Change this number to get a different static wave pattern
      >
      {/* <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-blue-100 via-blue-50 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
        <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <path fill="#2563EB" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-5.3C93.5,8.6,82.2,21.5,70.9,32.3C59.6,43.1,48.3,51.8,36.4,58.6C24.5,65.4,12,70.3,-1.2,72.4C-14.4,74.5,-29.9,73.8,-43.3,66.8C-56.7,59.8,-68.1,46.5,-75.6,31.7C-83.1,16.9,-86.7,0.6,-83.1,-14.3C-79.5,-29.2,-68.7,-42.7,-56.3,-50.8C-43.9,-58.9,-29.9,-61.6,-16.9,-64.5C-3.9,-67.4,8.1,-70.5,20.6,-73.6" transform="translate(100 100)" />
        </svg>
      </div> */}

      {showPrev && <PreviousResumeModal />}
      {isUploadingResume && <LoadingOverlay />}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-blue-100/60">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-600/20">
                <User className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Interview Setup</h1>
            </div>
            <p className="text-slate-500 max-w-md">Configure your session parameters to generate a tailored, realistic interview environment.</p>
          </div>
          
          <div className="mt-6 md:mt-0 flex gap-4 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-2 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span>{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
              <Shield className="w-4 h-4 text-green-500" />
              <span>{remainingSessions} Credits</span>
            </div>
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-24">
          
          {/* Left Column: Resume (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-50">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Resume Configuration
                </h2>
                <p className="text-sm text-slate-500 mt-1">Upload your CV to personalize questions.</p>
              </div>

              <div className="p-6 space-y-6">
                {/* Active Resume State */}
                {resumeFile ? (
                  <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/80 rounded-lg flex items-center justify-center border border-blue-100 shadow-sm text-blue-600">
                        {resumeUploaded ? <Check className="w-5 h-5" /> : <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"/>}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800 truncate max-w-[150px]">{resumeFile.name}</p>
                        <p className="text-xs text-blue-600 font-medium">
                          {resumeUploaded ? "Ready for analysis" : "Processing..."}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={removeResume}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove resume"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  /* Upload State */
                  <div className="space-y-4">
                    <label className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50/20 hover:bg-blue-50/50 hover:border-blue-400 transition-all group">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <div className="w-12 h-12 bg-white/80 rounded-full shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200">
                          <Upload className="w-6 h-6 text-blue-500" />
                        </div>
                        <p className="mb-1 text-sm text-slate-700 font-medium">Click to upload PDF</p>
                        <p className="text-xs text-slate-400">or drag and drop (Max 30MB)</p>
                      </div>
                      <input type="file" className="hidden" accept=".pdf" onChange={handleResumeUpload} disabled={isUploadingResume} />
                    </label>
                    
                    {/* Previous Resume Quick Action */}
                    {prev_resume && (
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-2 bg-white/80 text-slate-400">or</span>
                        </div>
                      </div>
                    )}

                    {prev_resume && (
                      <div className="bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-700">Previous Resume Found</p>
                          <button 
                            onClick={() => setShowPrev(true)}
                            className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1"
                          >
                            <Eye className="w-3 h-3" /> Preview content
                          </button>
                        </div>
                        <button 
                          onClick={sendPrevResume}
                          disabled={isUploadingResume}
                          className="px-3 py-1.5 bg-white/80 border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-slate-600 text-sm font-medium rounded-lg shadow-sm transition-all"
                        >
                          Use Recent
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Status Card (Mobile/Tablet only, hidden on large desktop usually, but useful here) */}
            <div className="bg-blue-600 rounded-xl p-5 text-white shadow-lg shadow-blue-600/20 lg:hidden">
               <h3 className="font-bold flex items-center gap-2 mb-2"><Zap className="w-4 h-4 text-yellow-300"/> Pro Tip</h3>
               <p className="text-sm text-blue-100 leading-relaxed">
                 Providing a specific Job Description yields 40% more relevant interview questions.
               </p>
            </div>
          </div>

          {/* Right Column: Job Description (7 cols) */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex-1 flex flex-col">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Target Job Description
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Paste the JD to simulate a real interview scenario.</p>
                </div>
                {!jobDescription && <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-1 rounded">Optional</span>}
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="relative flex-1">
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job title, requirements, and responsibilities here..."
                    className="w-full h-full min-h-[300px] p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none text-sm leading-relaxed"
                    disabled={isUploadingResume}
                  />
                  {jobDescription && (
                    <div className="absolute bottom-4 right-4 text-xs text-slate-400 bg-white/80 backdrop-blur px-2 py-1 rounded border border-slate-100">
                      {jobDescription.length} chars
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Footer / CTA Bar */}
        <div className="fixed bottom-0 inset-x-0 bg-white/80 border-t border-slate-200 p-4 lg:relative lg:bg-transparent lg:border-0 lg:p-0 z-40">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Status Text */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
              <div className={`w-2 h-2 rounded-full ${status.includes("Ready") || status.includes("successfully") ? "bg-green-500 animate-pulse" : "bg-blue-500"}`}></div>
              <span>Status: {status}</span>
            </div>

            {/* Main Action Button */}
            <button
              onClick={startInterview}
              disabled={isUploadingResume}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-3"
            >
              <span className="text-lg">Start Interview Session</span>
              <div className="bg-white/20 rounded-full p-1">
                <ChevronRight className="w-4 h-4 text-white" />
              </div>
            </button>
          </div>
        </div>

      </div>
      </StaticWavyBackground>
    </div>
  );
};

export default SessionSetup;