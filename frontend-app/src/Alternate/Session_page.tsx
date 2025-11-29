import React, { useState, useEffect } from 'react';
import { 
  User, Calendar, Clock, Upload, FileText, X, Check, 
  Play, Shield, Zap, AlertCircle, Briefcase, FileCheck, 
  ChevronRight, Sparkles, Server
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';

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
  
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Create session on component mount
  useEffect(() => {
    createSession();
  }, []);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setStatus("Initializing secure environment...");

      const userId = user?.id ?? "";
      const formData = new FormData();
      formData.append('user_id', userId);
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      const response = await fetch(`${serverUrl}/create_session`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.session_id);
        setStatus("Environment ready");
        setRemainingSessions(data.remaining);
      } else {
        setStatus(`Connection failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      setStatus("Connection error");
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const MAX_SIZE = 30 * 1024 * 1024; 

      if (file.size > MAX_SIZE) {
        alert("File size must be less than 30MB!");
        event.target.value = "";
        return;
      }
      setResumeFile(file);
      uploadResume(file);
    } else if (file) {
      setStatus("Please select a PDF file");
      setTimeout(() => setStatus("Ready"), 3000);
    }
  };

  const uploadResume = async (file: File) => {
    if (!sessionId) return;

    try {
      setIsUploadingResume(true);
      setStatus("Parsing resume...");

      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('resume', file);

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const response = await fetch(`${serverUrl}/upload_resume`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData,
      });

      if (response.ok) {
        setResumeUploaded(true);
        setStatus("Resume analyzed successfully");
        setTimeout(() => setStatus("Ready"), 3000);
      } else {
        setStatus(`Upload failed: ${response.status}`);
        setTimeout(() => setStatus("Ready"), 3000);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      setStatus("Upload error");
      setTimeout(() => setStatus("Ready"), 3000);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const uploadJobDescription = async (description: string) => {
    if (!sessionId || !description.trim()) return;

    try {
      setStatus("Processing job context...");

      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('job_desc', description.trim());

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const response = await fetch(`${serverUrl}/upload_desc`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData,
      });

      if (response.ok) {
        setStatus("Context applied");
        setTimeout(() => setStatus("Ready"), 2000);
      } else {
        setStatus(`Context failed: ${response.status}`);
        setTimeout(() => setStatus("Ready"), 3000);
      }
    } catch (error) {
      console.error('Error uploading job description:', error);
      setStatus("Context error");
      setTimeout(() => setStatus("Ready"), 3000);
    }
  };

  const removeResume = () => {
    setResumeFile(null);
    setResumeUploaded(false);
    setStatus("Resume removed");
    setTimeout(() => setStatus("Ready"), 2000);
  };

  const startInterview = async () => {
    if (!sessionId) return;

    try {
      setStatus("Launching interface...");
      
      // Upload job description if provided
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
      console.error('Error starting session:', error);
      setStatus("Launch error");
      setTimeout(() => setStatus("Ready"), 3000);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', month: 'long', day: 'numeric' 
    });
  };

  // --- LOADING STATE ---
  if (isCreatingSession || !sessionId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-10 max-w-sm w-full border border-blue-100 shadow-xl text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <Server className="absolute inset-0 m-auto w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-slate-900 text-lg font-bold mb-2">Configuring Environment</h2>
          <p className="text-slate-500 text-sm animate-pulse">{status}</p>
        </div>
      </div>
    );
  }

  // --- MAIN UI ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 pb-20">
      {/* Top Decoration */}
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-100/50 to-transparent pointer-events-none" />
      
      <div className="relative max-w-6xl mx-auto px-6 pt-12">
        
        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
            Configure Interview
          </h1>
          <p className="text-slate-600">
            Customize the AI's persona and context for a tailored practice session.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Context & Stats */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Session Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-slate-100">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-blue-200">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 font-medium">Candidate</div>
                  <div className="text-slate-900 font-bold">{user?.email?.split('@')[0] || 'Guest User'}</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-slate-500">
                    <Calendar className="w-4 h-4 mr-2" />
                    Date
                  </div>
                  <span className="font-medium text-slate-900">{formatDate(sessionStartTime)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-slate-500">
                    <Clock className="w-4 h-4 mr-2" />
                    Session ID
                  </div>
                  <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">
                    {sessionId?.substring(0, 8)}...
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-slate-500">
                    <Shield className="w-4 h-4 mr-2" />
                    Credits
                  </div>
                  <span className="font-bold text-blue-600">{remainingSessions} Remaining</span>
                </div>
              </div>
            </div>

            {/* How it works info */}
            <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
              <h3 className="text-blue-900 font-bold mb-3 flex items-center">
                <Sparkles className="w-4 h-4 mr-2" />
                How the AI prepares
              </h3>
              <p className="text-sm text-blue-800/80 leading-relaxed mb-4">
                The AI analyzes your resume keywords and the specific job description to generate relevant behavioral and technical questions.
              </p>
              
              {/* Contextual Diagram Tag */}
              
            </div>
          </div>

          {/* RIGHT COLUMN: Inputs & Actions */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. Resume Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:border-blue-300 transition-colors">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center">
                      <FileText className="w-5 h-5 text-blue-500 mr-2" />
                      Resume Context
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Upload your PDF so the AI knows your background.
                    </p>
                  </div>
                  {resumeUploaded && <Check className="w-5 h-5 text-green-500" />}
                </div>

                {!resumeFile ? (
                  <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 hover:border-blue-400 transition-all">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-slate-400 mb-2 group-hover:text-blue-500 transition-colors" />
                      <p className="text-sm text-slate-600 font-medium">Click to upload PDF</p>
                      <p className="text-xs text-slate-400 mt-1">Max size 30MB</p>
                    </div>
                    <input 
                      type="file" 
                      accept=".pdf" 
                      className="hidden" 
                      onChange={handleResumeUpload} 
                      disabled={isUploadingResume}
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-blue-100">
                        {isUploadingResume ? (
                           <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                           <FileCheck className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 truncate max-w-[200px]">
                          {resumeFile.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={removeResume}
                      disabled={isUploadingResume}
                      className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Job Description Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors">
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center">
                    <Briefcase className="w-5 h-5 text-blue-500 mr-2" />
                    Target Role
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Paste the job description to simulate a specific interview.
                  </p>
                </div>
                
                <div className="relative">
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer at Google. Responsibilities include..."
                    className="w-full h-32 p-4 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
                    disabled={isUploadingResume}
                  />
                  <div className="absolute bottom-3 right-3">
                    {jobDescription.length > 0 && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium flex items-center">
                        <Check className="w-3 h-3 mr-1" /> Ready
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Action / Status Bar */}
            <div className="bg-slate-900 text-white rounded-2xl p-1 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center justify-between">
              
              {/* Status Text */}
              <div className="flex-1 px-6 py-4 flex items-center gap-3">
                {status.includes("error") || status.includes("failed") ? (
                   <AlertCircle className="w-5 h-5 text-red-400" />
                ) : (
                   <Zap className={`w-5 h-5 ${status === "Environment ready" || status === "Ready" ? "text-yellow-400" : "text-blue-400 animate-pulse"}`} />
                )}
                <span className="text-sm font-medium text-slate-300">
                  System Status: <span className="text-white">{status}</span>
                </span>
              </div>

              {/* Action Button */}
              <button
                onClick={startInterview}
                disabled={isUploadingResume}
                className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 group"
              >
                <span>Initialize Interview</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionSetup;