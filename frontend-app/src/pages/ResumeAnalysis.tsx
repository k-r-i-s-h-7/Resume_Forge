// pages/ResumeAnalysisPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, FileText, Download, RotateCcw, Sparkles } from 'lucide-react';
import { supabase } from '@/utils/SupabaseClient';
import { toast } from 'sonner';

interface ResumeAnalysisState {
  sessionId: string;
  serverUrl: string;
}

const ResumeAnalysisPage: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [analysis, setAnalysis] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const [sessionData, setSessionData] = useState<any>(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const websocketRef = useRef<WebSocket | null>(null);
  const analysisEndRef = useRef<HTMLDivElement>(null);

  const state = location.state as ResumeAnalysisState;

  useEffect(() => {
    if (!state?.sessionId) {
      navigate('/voice-chat');
      return;
    }
    initializeAnalysis();
  }, [state]);

  useEffect(() => {
    if (analysisEndRef.current) {
      analysisEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [analysis]);

  const initializeAnalysis = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        setError('Authentication failed');
        return;
      }

      // Connect to WebSocket
      const wsUrl = state.serverUrl.replace('http://', 'ws://').replace('https://', 'wss://');
      const ws = new WebSocket(`${wsUrl}/resume_analysis/${state.sessionId}`);
      websocketRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected for resume analysis');
        setIsConnected(true);
        setIsLoading(false);
        setIsStreaming(true);
      };

      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'output':
              setAnalysis(prev => prev + data.content);
              break;
              
            case 'done':
              setIsStreaming(false);
              toast.success('Resume analysis completed!');
              break;
              
            case 'error':
              setError(data.content);
              setIsStreaming(false);
              setIsLoading(false);
              toast.error('Analysis failed');
              break;
          }
        } catch (e) {
          console.error('Error parsing WebSocket message:', e);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        if (event.code !== 1000) {
          setError('Connection lost');
          setIsStreaming(false);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Connection error');
        setIsStreaming(false);
        setIsLoading(false);
      };

    } catch (error) {
      console.error('Initialization error:', error);
      setError('Failed to initialize analysis');
      setIsLoading(false);
    }
  };

  const downloadAnalysis = () => {
    const element = document.createElement('a');
    const file = new Blob([analysis], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `resume-analysis-${state.sessionId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const restartAnalysis = () => {
    setAnalysis('');
    setError('');
    initializeAnalysis();
  };

  const goBack = () => {
    if (websocketRef.current) {
      websocketRef.current.close();
    }
    navigate('/voice-chat');
  };

  if (!state?.sessionId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={goBack}
                className="flex items-center justify-center w-10 h-10 
                         bg-blue-100 hover:bg-blue-200 
                         rounded-lg transition-colors duration-200"
                         title='Close'
              >
                <ArrowLeft className="w-5 h-5 text-blue-700" />
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Resume Analysis</h1>
                  <p className="text-gray-600 text-sm">AI-powered resume review vs. job description</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {isStreaming && (
                <div className="flex items-center space-x-2 bg-blue-100 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="text-blue-700 text-sm font-medium">Analyzing...</span>
                </div>
              )}
              
              {analysis && !isStreaming && (
                <button
                  onClick={downloadAnalysis}
                  className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 
                           text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              )}
              
              <button
                onClick={restartAnalysis}
                disabled={isStreaming}
                className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 
                         disabled:bg-gray-400 text-white px-4 py-2 rounded-lg 
                         transition-colors duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Status Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-700 font-medium">Connection</span>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              {isConnected ? 'Connected to analysis service' : 'Disconnected'}
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${isStreaming ? 'bg-blue-500 animate-pulse' : isLoading ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
              <span className="text-gray-700 font-medium">Status</span>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              {isLoading ? 'Initializing...' : isStreaming ? 'Analysis in progress' : 'Analysis complete'}
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span className="text-gray-700 font-medium">AI Analysis</span>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              Powered by Gemini AI for comprehensive review
            </p>
          </div>
        </div>

        {/* Analysis Output */}
        <div className="bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
            <h2 className="text-2xl font-bold text-white">Resume Analysis Report</h2>
            <p className="text-blue-100 mt-2">
              Comprehensive review of your resume against the job description
            </p>
          </div>

          <div className="p-8 min-h-[600px] max-h-[600px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-48">
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Initializing resume analysis...</p>
                </div>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center h-48">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-red-500" />
                  </div>
                  <p className="text-red-600 font-medium mb-2">Analysis Failed</p>
                  <p className="text-gray-600">{error}</p>
                  <button
                    onClick={restartAnalysis}
                    className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : analysis ? (
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap leading-relaxed text-gray-700">
                  {analysis}
                  {isStreaming && (
                    <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                  )}
                </div>
                <div ref={analysisEndRef} />
              </div>
            ) : (
              <div className="flex items-center justify-center h-48">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-blue-500" />
                  </div>
                  <p className="text-gray-600">Analysis will appear here...</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {analysis && !isStreaming && (
            <div className="bg-gray-50 border-t border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <p className="text-gray-600 text-sm">
                  Analysis completed • {new Date().toLocaleDateString()}
                </p>
                <button
                  onClick={downloadAnalysis}
                  className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 
                           text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">💡 Tips for Better Results</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-600">
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Ensure your resume is in PDF format</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Provide a detailed job description</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Include relevant skills and experience</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Keep your resume up to date</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalysisPage;