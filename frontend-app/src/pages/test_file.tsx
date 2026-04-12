import React, { useState, useEffect } from 'react';
import {
  User, Calendar, Clock, Upload, FileText, X, Check,
  Play, Shield, ChevronRight, Eye, RefreshCw, AlertCircle, Zap, Loader2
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
  const [previousResume, setPreviousResume] = useState<{
    res_id: string;
    resume_filename: string;
    resume_url: string;
  } | null>(null);

  const [showPrev, setShowPrev] = useState(false);
  const [interviewType, setInterviewType] = useState("technical");

  const navigate = useNavigate();
  const { user } = useAuth();

  // Don't create session on mount - create it when user clicks "Start Interview"
  useEffect(() => {
    // Just fetch previous resume info if available
    GetPreviousResume();
  }, []);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setStatus("Creating secure session environment...");

      const userId = user?.id ?? "";
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('interview_type', interviewType);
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

  const GetPreviousResume = async () => {
    try {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;

        const response = await fetch(
        `${serverUrl}/resume`,
        {
            headers: {
            Authorization: `Bearer ${accessToken}`,
            },
        }
        );

        if (!response.ok) return;

        const json = await response.json();

        // Handle both nested and flat structures
        const resumeData = json.resume || json;

        if (!resumeData || !resumeData.res_id) return;

        setPreviousResume({
            res_id: resumeData.res_id,
            resume_filename: resumeData.resume_filename || "Previous Resume.pdf",
            resume_url: resumeData.signed_url || resumeData.resume_url,
        });
    } catch (err) {
        console.error("Error getting previous resume", err);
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
      // Don't upload yet - will upload when starting interview
      setStatus("Resume selected - will be uploaded when you start the interview");
    } else if (file) {
      setStatus("Please select a valid PDF file");
    }
  };

  const sendPrevResume = async () => {
    if (!previousResume) return;

    setResumeUploaded(true);
    setResumeFile(
      new File([], previousResume.resume_filename, {
        type: "application/pdf",
      })
    );
    setStatus("Previous resume selected - will be used when you start the interview");
    setShowPrev(false);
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
    try {
      setStatus("Creating session with selected interview format...");
      setIsCreatingSession(true);

      // Step 1: Create session with interview type
      const userId = user?.id ?? "";
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('interview_type', interviewType);
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      const response = await fetch(`${serverUrl}/create_session`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        body: formData,
      });

      if (!response.ok) {
        setStatus("Failed to create session");
        setIsCreatingSession(false);
        return;
      }

      const data = await response.json();
      const newSessionId = data.session_id;
      setSessionId(newSessionId);
      setRemainingSessions(data.remaining);

      // Step 2: Upload resume if selected
      if (resumeFile && !resumeUploaded) {
        setStatus("Uploading resume...");
        const resumeFormData = new FormData();
        resumeFormData.append('session_id', newSessionId);
        resumeFormData.append('resume', resumeFile);

        await fetch(`${serverUrl}/upload_resume`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${accessToken}` },
          body: resumeFormData,
        });
      }

      // Step 3: Upload job description if provided
      if (jobDescription.trim()) {
        setStatus("Uploading job description...");
        const jdFormData = new FormData();
        jdFormData.append('session_id', newSessionId);
        jdFormData.append('job_desc', jobDescription.trim());

        await fetch(`${serverUrl}/upload_desc`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${accessToken}` },
          body: jdFormData,
        });
      }

      // Step 4: Navigate to interview
      setStatus("Launching interview environment...");
      navigate("/interview", {
        state: {
          sessionId: newSessionId,
          serverUrl,
          hasResume: resumeUploaded || !!resumeFile,
          hasJobDescription: jobDescription.trim().length > 0,
          interviewType
        }
      });
    } catch (error) {
      console.error('Error starting interview:', error);
      setStatus("Initialization error");
      setIsCreatingSession(false);
    }
  };

  // --- Component Specific Loader ---
  const SectionLoader = ({ message }: { message: string }) => (
    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-xl transition-all duration-300">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
        <p className="text-sm font-medium text-slate-600 animate-pulse">{message}</p>
    </div>
  );

  const PreviousResumeModal = () => (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white/80 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col h-[85vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
          <div className="flex items-center gap-2 text-slate-700">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold">Archived Resume</h3>
          </div>
          <button onClick={() => setShowPrev(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors" title='Close'>
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* PDF Viewer Content */}
        <div className="flex-1 bg-slate-100 relative w-full overflow-hidden">
            {previousResume?.resume_url ? (
            <object
                data={previousResume.resume_url}
                type="application/pdf"
                className="w-full h-full block"
            >
                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4 p-6 text-center">
                    <AlertCircle className="w-10 h-10 text-slate-400" />
                    <div>
                        <p className="font-medium text-slate-700">Preview not available in this browser</p>
                        <p className="text-sm mb-4">Your browser is set to download PDFs automatically.</p>
                        <a 
                            href={previousResume.resume_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                            <Eye className="w-4 h-4" /> Open in New Tab
                        </a>
                    </div>
                </div>
            </object>
            ) : (
                <div className="flex items-center justify-center h-full text-slate-400">
                    <p>Resume URL not found.</p>
                </div>
            )}
        </div>

        {/* Footer */}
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

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-x-hidden font-sans text-slate-900">
      {/* Background Decor */}
      <StaticWavyBackground
        backgroundFill='rgb(242 251 255)'
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        noiseOffset={3}
      >
        {showPrev && <PreviousResumeModal />}

        <div className="relative max-w-7xl mx-auto  sm:px-6 lg:px-8 py-5 flex flex-col min-h-screen">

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
                {isCreatingSession ? (
                    <span className="w-16 h-4 bg-slate-200 animate-pulse rounded"></span>
                ) : (
                    <span>{remainingSessions} Credits</span>
                )}
              </div>
            </div>
          </header>

          {/* Interview Type Selection */}
              <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative mb-8">
                <div className="p-6 border-b border-slate-50">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-blue-600" />
                    Interview Format
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Select the type of interview you want to practice.</p>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      {
                        value: "technical",
                        label: "Technical Interview",
                        description: "Deep dive into technical knowledge, architecture, and problem-solving",
                        icon: "💻",
                        color: "blue"
                      },
                      {
                        value: "hr",
                        label: "HR Interview",
                        description: "Cultural fit, motivation, career alignment, and interpersonal skills",
                        icon: "👥",
                        color: "purple"
                      },
                      {
                        value: "behavioral",
                        label: "Behavioral Interview",
                        description: "STAR method-based questions assessing past behavior and experiences",
                        icon: "🎯",
                        color: "green"
                      },
                      {
                        value: "system_design",
                        label: "System Design",
                        description: "Design scalable, reliable, and maintainable systems",
                        icon: "🏗️",
                        color: "orange"
                      },
                      {
                        value: "coding",
                        label: "Coding Interview",
                        description: "Algorithmic thinking, code quality, and optimization discussion",
                        icon: "⌨️",
                        color: "red"
                      },
                      {
                        value: "managerial",
                        label: "Managerial/Leadership",
                        description: "Leadership, team management, project delivery, and strategic thinking",
                        icon: "📊",
                        color: "indigo"
                      }
                    ].map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setInterviewType(type.value)}
                        disabled={isCreatingSession || isUploadingResume}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed ${
                          interviewType === type.value
                            ? `border-${type.color}-500 bg-${type.color}-50 shadow-md`
                            : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="text-2xl mb-2">{type.icon}</div>
                        <h3 className={`font-bold text-sm mb-1 ${
                          interviewType === type.value ? `text-${type.color}-700` : "text-slate-800"
                        }`}>
                          {type.label}
                        </h3>
                        <p className={`text-xs ${
                          interviewType === type.value ? `text-${type.color}-600` : "text-slate-500"
                        }`}>
                          {type.description}
                        </p>
                        {interviewType === type.value && (
                          <div className={`absolute top-2 right-2 w-5 h-5 rounded-full bg-${type.color}-500 flex items-center justify-center`}>
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-24">

            {/* Left Column: Resume (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
                
                {/* Specific Loader for Resume Section */}
                {(isCreatingSession || isUploadingResume) && (
                    <SectionLoader message={isCreatingSession ? "Connecting..." : status} />
                )}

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
                          <Check className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800 truncate max-w-[150px]">{resumeFile.name}</p>
                          <p className="text-xs text-blue-600 font-medium">
                            Ready to upload
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={removeResume}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove resume"
                        disabled={isCreatingSession}
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    /* Upload State */
                    <div className="space-y-4">
                      <label className={`relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50/20 hover:bg-blue-50/50 hover:border-blue-400 transition-all group ${isCreatingSession ? 'pointer-events-none opacity-50' : ''}`}>
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <div className="w-12 h-12 bg-white/80 rounded-full shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200">
                            <Upload className="w-6 h-6 text-blue-500" />
                          </div>
                          <p className="mb-1 text-sm text-slate-700 font-medium">Click to upload PDF</p>
                          <p className="text-xs text-slate-400">or drag and drop (Max 30MB)</p>
                        </div>
                        <input type="file" className="hidden" accept=".pdf" onChange={handleResumeUpload} disabled={isUploadingResume || isCreatingSession} />
                      </label>

                      {/* Previous Resume Quick Action */}
                      {previousResume && !isCreatingSession && (
                        <>
                            <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white/80 text-slate-400">or</span>
                            </div>
                            </div>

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
                        </>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Status Card (Mobile/Tablet only) */}
              <div className="bg-blue-600 rounded-xl p-5 text-white shadow-lg shadow-blue-600/20 lg:hidden">
                <h3 className="font-bold flex items-center gap-2 mb-2"><Zap className="w-4 h-4 text-yellow-300" /> Pro Tip</h3>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Providing a specific Job Description yields 40% more relevant interview questions.
                </p>
              </div>
            </div>

            {/* Right Column: Job Description (7 cols) */}
            <div className="lg:col-span-7 flex flex-col h-full">
              <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex-1 flex flex-col relative">
                
                {/* Specific Loader for JD Section if Session is creating */}
                {isCreatingSession && (
                    <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-[1px] rounded-2xl flex items-center justify-center">
                        <div className="flex items-center gap-2 text-slate-400">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="text-sm font-medium">Starting interview...</span>
                        </div>
                    </div>
                )}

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
                      className={`w-full h-full min-h-[300px] p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none text-sm leading-relaxed ${isCreatingSession ? 'opacity-50' : ''}`}
                      disabled={isUploadingResume || isCreatingSession}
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
                disabled={isUploadingResume || isCreatingSession}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-3"
              >
                {isCreatingSession ? (
                     <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-lg">Preparing Session...</span>
                     </>
                ) : (
                    <>
                        <span className="text-lg">Start Interview Session</span>
                        <div className="bg-white/20 rounded-full p-1">
                        <ChevronRight className="w-4 h-4 text-white" />
                        </div>
                    </>
                )}
              </button>
            </div>
          </div>

        </div>
      </StaticWavyBackground>
    </div>
  );
};

export default SessionSetup;