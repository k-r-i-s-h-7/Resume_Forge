import React, { useState, useEffect } from 'react';
import { User, Calendar, Clock, Upload, FileText, X, Check } from 'lucide-react';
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
  const [remainingSessions,setRemainingSessions] = useState(0);
  
  const navigate = useNavigate();
  const { user } = useAuth();
  
  
  // Create session on component mount
  useEffect(() => {
    createSession();
  }, []);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setStatus("Creating session...");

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
        setStatus("Session created - Ready to setup interview");
        setRemainingSessions(data.remaining)
      } else {
        setStatus(`Failed to create session: ${response.status}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      setStatus("Error creating session");
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const MAX_SIZE = 30 * 1024 * 1024; 

      if (file.size > MAX_SIZE) {
        alert("File size must be less than 2MB!");
        event.target.value = "";
        return;
      }
      setResumeFile(file);
      uploadResume(file);
    } else if (file) {
      setStatus("Please select a PDF file");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    }
  };

  const uploadResume = async (file: File) => {
    if (!sessionId) return;

    try {
      setIsUploadingResume(true);
      setStatus("Uploading resume...");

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
        setStatus("Resume uploaded successfully!");
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      } else {
        setStatus(`Resume upload failed: ${response.status}`);
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      setStatus("Resume upload error");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const uploadJobDescription = async (description: string) => {
    if (!sessionId || !description.trim()) return;

    try {
      setStatus("Uploading job description...");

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
        setStatus("Job description uploaded successfully!");
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 2000);
      } else {
        setStatus(`Job description upload failed: ${response.status}`);
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      }
    } catch (error) {
      console.error('Error uploading job description:', error);
      setStatus("Job description upload error");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    }
  };

  const removeResume = () => {
    setResumeFile(null);
    setResumeUploaded(false);
    setStatus("Resume removed");
    setTimeout(() => setStatus("Session created - Ready to setup interview"), 2000);
  };

  const startInterview = async () => {
    if (!sessionId) return;

    try {
      setStatus("Starting interview session...");
      
      // Upload job description if provided
      if (jobDescription.trim()) {
        await uploadJobDescription(jobDescription);
      }

      // Navigate to interview page with session data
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
      setStatus("Error starting session");
      setTimeout(() => setStatus("Ready to start interview"), 3000);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Show loading screen while creating session
  if (isCreatingSession || !sessionId) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-background via-primary/30 to-background">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
             style={{backgroundImage: 'url("/Interviewer_image.png")'}} />
        <div className="absolute inset-0 bg-foreground opacity-40" />
        
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-primary-foreground/20 shadow-2xl text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="text-primary-foreground text-xl font-bold">Creating Session</span>
            </div>
            <p className="text-primary-foreground/80 text-sm">{status}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-background via-primary/30 to-background">
      {/* Background Image Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
        style={{backgroundImage: 'url("/Interviewer_image.png")'}}
      />
      
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-foreground opacity-40" />

      <div className="relative z-10 min-h-screen flex flex-col py-24">
        {/* Header */}
        <div className="p-6">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-primary-foreground/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-primary-foreground">AI Interview Session</h1>
                  <p className="text-primary-foreground/70">Interactive Voice Interview Platform</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 text-primary-foreground mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{formatDate(sessionStartTime)}</span>
                </div>
                <div className="flex items-center space-x-2 text-primary-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Started: {formatTime(sessionStartTime)}</span>
                </div>
                <div className="flex items-center space-x-2 text-primary-foreground">
                  <span className="text-sm">Sessions Remaining: {remainingSessions}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resume Upload Section */}
        <div className="px-6 mb-6">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-primary-foreground/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-blue-300" />
                  <span className="text-primary-foreground font-medium">Resume</span>
                </div>
                {resumeFile && (
                  <div className="flex items-center space-x-2 bg-primary-foreground/20 rounded-lg px-3 py-1">
                    {resumeUploaded ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    )}
                    <span className="text-primary-foreground text-sm">{resumeFile.name}</span>
                    <button
                      onClick={removeResume}
                      disabled={isUploadingResume}
                      className="text-destructive hover:text-destructive/80 disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              {!resumeFile && (
                <label className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Upload Resume PDF</span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleResumeUpload}
                    className="hidden"
                    disabled={isUploadingResume}
                    
                  />
                </label>
              )}
            </div>
            
            {!resumeFile && (
              <p className="text-primary-foreground/70 text-sm">
                Upload your resume to get personalized interview questions based on your experience
              </p>
            )}
          </div>
        </div>

        {/* Job Description Section */}
        <div className="px-6 mb-6">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-primary-foreground/20">
            <div className="flex items-center space-x-2 mb-4">
              <FileText className="w-5 h-5 text-green-300" />
              <span className="text-primary-foreground font-medium">Job Description</span>
              <span className="text-primary-foreground/60 text-sm">(Optional)</span>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to get role-specific interview questions..."
              className="w-full h-32 bg-primary-foreground/20 border border-primary-foreground/30 rounded-lg px-4 py-3 text-primary-foreground placeholder-primary-foreground/60 focus:outline-none focus:border-primary focus:bg-primary-foreground/25 transition-colors resize-none"
              disabled={isUploadingResume}
            />
            <p className="text-primary-foreground/70 text-sm mt-2">
              Adding a job description helps the AI ask more targeted questions relevant to the role
            </p>
          </div>
        </div>

        {/* Start Interview Section */}
        <div className="flex-1 flex items-center justify-center px-6 pb-6">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-primary-foreground/20 shadow-2xl text-center">
            <h2 className="text-primary-foreground text-xl font-bold mb-4">Ready to Start?</h2>
            <p className="text-primary-foreground/80 text-sm mb-6">
              {resumeFile ? "Resume uploaded" : "No resume uploaded"} • 
              {jobDescription.trim() ? " Job description added" : " No job description"}
            </p>
            
            {status.includes("Starting") || status.includes("Uploading") ? (
              <div className="flex items-center justify-center space-x-3 py-3">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="text-primary-foreground font-medium">{status}</span>
              </div>
            ) : (
              <button
                onClick={startInterview}
                disabled={isUploadingResume}
                className="w-full py-4 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-primary-foreground rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:hover:scale-100"
              >
                Start Interview Session
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6">
          <div className="bg-primary-foreground/10 backdrop-blur-md rounded-xl p-4 max-w-4xl mx-auto border border-primary-foreground/20">
            <div className="flex items-center justify-between text-primary-foreground/70 text-sm">
              <span>Session ID: {sessionId}</span>
              <span>Server: {serverUrl.includes('localhost') ? 'Local Development' : 'Production'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionSetup;