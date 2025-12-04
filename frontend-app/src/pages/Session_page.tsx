import React, { useState, useEffect } from 'react';
import { User, Calendar, Clock, Upload, FileText, X, Check, Play, Shield, Zap } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';

interface SessionSetupProps {
  serverUrl?: string;
}
interface ResumeString {
  resume_text?: string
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
  const [prev_resume, setPreviousResume] = useState(null)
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
        setRemainingSessions(data.remaining);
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
        alert("File size must be less than 30MB!");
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
  const sendPrevResume = async () => {
    try {
      if (!prev_resume || !sessionId) {
        return
      }
      const userId = user?.id ?? "";
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('resume_text', prev_resume)
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const response = await fetch(`${serverUrl}/use_resume`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData,
      });

      if (response.ok) {
        setResumeUploaded(true);
        setStatus("Resume uploaded successfully!");
        console.log("Resume uploaded successfully!")
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      } else {
        setStatus(`Resume upload failed: ${response.status}`);
        console.log(`Resume upload failed: ${response.status}`)
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      setStatus("Resume upload error");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    } finally {
      setIsUploadingResume(false);
    }
  }

  const uploadResume = async (file: File) => {
    if (!sessionId) return;

    try {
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
  const GetPreviousresume = async () => {
    try {
      const { data, error } = await supabase
        .from("resumes")
        .select("resume_text")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      console.log(JSON.stringify(data, null, 2));
      setPreviousResume(data?.[0]?.resume_text ?? "");


    } catch (error) {
      console.log("Error", error);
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
      <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-blue-300 to-indigo-300">


        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-blue-200 shadow-2xl text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-blue-800 text-xl font-bold">Creating Session</span>
            </div>
            <p className="text-blue-600 text-sm">{status}</p>
          </div>
        </div>
      </div>
    );
  }

  return (

    <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-blue-300 to-indigo-400">
      {showPrev &&
        (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
            <div className="bg-white w-11/12 max-w-2xl rounded-xl shadow-xl p-6 relative">
              {/* Close Button */}
              <button
                onClick={() => setShowPrev(false)}
                className="absolute top-3 right-3 text-gray-600 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-semibold text-blue-900 mb-4">
                Your Previous Resume
              </h2>

              <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto whitespace-pre-wrap">
                {prev_resume || "No previous resume found."}
              </div>
            </div>
          </div>
        )}
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-200/30 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: 'url("/Interviewer_image.png")' }} />
      <div className="relative z-10 min-h-screen flex flex-col py-24">
        {/* Header */}
        <div className="p-6">
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-blue-200 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-blue-900">AI Interview Session</h1>
                  <p className="text-blue-700/80">Interactive Voice Interview Platform</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 text-blue-800 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">{formatDate(sessionStartTime)}</span>
                </div>
                <div className="flex items-center space-x-2 text-blue-800 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Started: {formatTime(sessionStartTime)}</span>
                </div>
                <div className="flex items-center space-x-2 text-blue-800">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Sessions Remaining: {remainingSessions}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resume Upload Section */}
        {prev_resume &&
          <div className="px-6 mb-6">
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-blue-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="text-blue-900 font-semibold">
                        Use Your Previous Resume?
                      </span>

                      {/* 🔵 Button to open previous resume view */}
                      <button
                        onClick={() => setShowPrev(true)}
                        className="text-blue-600 underline hover:text-blue-800"
                      >
                        View Previous Resume
                      </button>
                    </div>

                    {resumeFile && (
                      <div className="flex items-center space-x-2 bg-blue-100 rounded-lg px-3 py-1 border border-blue-200">
                        {resumeUploaded ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        )}
                        <span className="text-blue-800 text-sm font-medium">
                          {resumeFile.name}
                        </span>
                        <button
                          onClick={removeResume}
                          disabled={isUploadingResume}
                          className="text-red-500 hover:text-red-600 disabled:opacity-50 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 🔵 RESUME VIEWER BOX (Appears when button clicked) */}

                </div>


                {!resumeFile && (
                  <label className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg cursor-pointer transition-all shadow-md hover:shadow-lg">
                    <Upload className="w-4 h-4" />
                    <button
                      onClick={sendPrevResume}
                      disabled={isUploadingResume}
                      className="text-white disabled:opacity-50 transition-colors"
                    >
                      Use Previous Resume
                    </button>
                  </label>
                )}
              </div>

              {!resumeFile && (
                <p className="text-blue-700/80 text-sm">
                  Upload your resume to get personalized interview questions based on your experience
                </p>
              )}
            </div>
          </div>
        }
        <div className="px-6 mb-6">
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-blue-200 shadow-lg z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  <span className="text-blue-900 font-semibold">Resume</span>
                </div>
                {resumeFile && (
                  <div className="flex items-center space-x-2 bg-blue-100 rounded-lg px-3 py-1 border border-blue-200">
                    {resumeUploaded ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    )}
                    <span className="text-blue-800 text-sm font-medium">{resumeFile.name}</span>
                    <button
                      onClick={removeResume}
                      disabled={isUploadingResume}
                      className="text-red-500 hover:text-red-600 disabled:opacity-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {!resumeFile && (
                <label className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg cursor-pointer transition-all shadow-md hover:shadow-lg">
                  <Upload className="w-4 h-4" />
                  <span className="font-medium">Upload Resume PDF</span>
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
              <p className="text-blue-700/80 text-sm">
                Upload your resume to get personalized interview questions based on your experience
              </p>
            )}
          </div>
        </div>

        {/* Job Description Section */}
        <div className="px-6 mb-6">
          <div className=" backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-blue-200 shadow-lg bg bg-white/60">
            <div className="flex items-center space-x-2 mb-4">
              <FileText className="w-5 h-5 text-blue-500" />
              <span className="text-blue-700 font-semibold">Job Description</span>
              <span className="text-blue-700/60 text-sm">(Optional)</span>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to get role-specific interview questions..."
              className="w-full h-32 bg-blue-50/50 border border-blue-200 rounded-lg px-4 py-3 text-blue-900 placeholder-blue-700/60 focus:outline-none focus:border-blue-500 focus:bg-blue-50 transition-colors resize-none"
              disabled={isUploadingResume}
            />
            <p className="text-blue-700/80 text-sm mt-2">
              Adding a job description helps the AI ask more targeted questions relevant to the role
            </p>
          </div>
        </div>

        {/* Start Interview Section */}
        <div className="flex-1 flex items-center justify-center px-6 pb-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 max-w-md w-full border border-blue-400 shadow-2xl text-center">
            <h2 className="text-white text-xl font-bold mb-4">Ready to Start?</h2>
            <p className="text-blue-100 text-sm mb-6">
              {resumeFile ? "✓ Resume uploaded" : " No resume uploaded"} •
              {jobDescription.trim() ? " ✓ Job description added" : " No job description"}
            </p>

            {status.includes("Starting") || status.includes("Uploading") ? (
              <div className="flex items-center justify-center space-x-3 py-3">
                <div className="w-6 h-6 border-2 border-blue-200 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-white font-medium">{status}</span>
              </div>
            ) : (
              <button
                onClick={startInterview}
                disabled={isUploadingResume}
                className="w-full py-4 bg-white hover:bg-blue-50 disabled:bg-blue-300 disabled:text-blue-100 disabled:cursor-not-allowed text-blue-600 rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:hover:scale-100 shadow-lg flex items-center justify-center space-x-2"
              >
                <Play className="w-5 h-5" />
                <span>Start Interview Session</span>
              </button>
            )}

            {/* Status indicator */}
            <div className="mt-4 flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-blue-200 text-xs font-medium">{status}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionSetup;