import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Activity, Send, CheckCircle2, AlertCircle, 
  Loader2, Sparkles, ChevronRight, User, Shield 
} from 'lucide-react';
import { StaticWavyBackground } from '@/components/StaticWavy';

interface ResumeAnalysisProps {
  serverHttpUrl?: string;
  serverWsUrl?: string;
}

interface AnalysisMessage {
  id: string;
  type: 'user' | 'system';
  content: string;
  timestamp: Date;
}

const ResumeAnalysis: React.FC<ResumeAnalysisProps> = ({
  serverHttpUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  serverWsUrl = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000',
}) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [content, setContent] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState<AnalysisMessage[]>([]);
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Step 1: Create the session via HTTP POST on component mount
  useEffect(() => {
    createSession();
  }, []);

  // Step 2: Connect WebSocket once the session ID is available
  useEffect(() => {
    if (sessionId) {
      connectWebSocket();
    }
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [sessionId]);

  // Auto-scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setConnectionStatus('connecting');
      
      const response = await fetch(`${serverHttpUrl}/resume_analysis/session`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.session_id);
      } else {
        throw new Error(`Failed to create session: ${response.status}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      setConnectionStatus('disconnected');
    } finally {
      setIsCreatingSession(false);
    }
  };

  const connectWebSocket = () => {
    if (!sessionId) return;
    
    setConnectionStatus('connecting');
    const ws = new WebSocket(`${serverWsUrl}/resume_analysis?session_id=${sessionId}`);

    ws.onopen = () => {
      setConnectionStatus('connected');
      addMessage('system', 'Secure session established. Ready to analyze resume content.');
    };

    ws.onmessage = (event) => {
      setIsAnalyzing(false);
      try {
        const data = JSON.parse(event.data);
        addMessage('system', data.message || data.content || JSON.stringify(data));
      } catch {
        addMessage('system', event.data);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket Error:", error);
      setConnectionStatus('disconnected');
      setIsAnalyzing(false);
    };

    ws.onclose = () => {
      setConnectionStatus('disconnected');
      setIsAnalyzing(false);
    };

    wsRef.current = ws;
  };

  const addMessage = (type: 'user' | 'system', text: string) => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      type,
      content: text,
      timestamp: new Date()
    }]);
  };

  const handleAnalyze = () => {
    if (!content.trim() || connectionStatus !== 'connected' || !wsRef.current) return;

    setIsAnalyzing(true);
    addMessage('user', content);
    
    wsRef.current.send(JSON.stringify({
      content: content.trim()
    }));

    setContent(""); 
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleAnalyze();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-x-hidden font-sans text-slate-900">
      <StaticWavyBackground
        backgroundFill='rgb(242 251 255)'
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        noiseOffset={3}
      >
        <div className="relative max-w-7xl mx-auto sm:px-6 lg:px-8 py-5 flex flex-col min-h-screen">
          
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-blue-100/60">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-600/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Live Resume Analysis</h1>
              </div>
              <p className="text-slate-500 max-w-md">Get real-time feedback and heuristic breakdowns of your candidate's resume content.</p>
            </div>

            <div className="mt-6 md:mt-0 flex gap-4 text-sm font-medium text-slate-500">
              <div className="flex items-center gap-2 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                <Shield className="w-4 h-4 text-blue-500" />
                {isCreatingSession ? (
                   <span className="w-16 h-4 bg-slate-200 animate-pulse rounded"></span>
                ) : (
                   <span>ID: {sessionId?.substring(0, 8) || 'None'}</span>
                )}
              </div>
              <div className={`flex items-center gap-2 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm ${
                connectionStatus === 'connected' ? 'text-green-600' : 
                connectionStatus === 'connecting' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {connectionStatus === 'connecting' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                <span className="capitalize">{connectionStatus}</span>
              </div>
            </div>
          </header>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-24 flex-1">
            
            {/* Left Column: Input Area */}
            <div className="lg:col-span-5 flex flex-col h-full space-y-6">
              <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex-1 flex flex-col relative overflow-hidden">
                {isCreatingSession && (
                   <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center transition-all duration-300">
                     <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                     <p className="text-sm font-medium text-slate-600 animate-pulse">Initializing Session...</p>
                   </div>
                )}

                <div className="p-6 border-b border-slate-50">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Input Content
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Paste resume bullets, experience, or summaries to analyze.</p>
                </div>

                <div className="p-6 flex-1 flex flex-col relative">
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="E.g., Led a team of 5 developers to build a scalable microservices architecture..."
                    className="w-full h-full min-h-[300px] p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none text-sm leading-relaxed"
                    disabled={connectionStatus !== 'connected' || isAnalyzing || isCreatingSession}
                  />
                  <div className="absolute bottom-8 right-8 text-xs text-slate-400 bg-white/80 backdrop-blur px-2 py-1 rounded border border-slate-100">
                    Ctrl + Enter to send
                  </div>
                </div>

                <div className="p-4 border-t border-slate-50 bg-slate-50/50">
                  <button
                    onClick={handleAnalyze}
                    disabled={!content.trim() || connectionStatus !== 'connected' || isAnalyzing}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Send for Analysis
                      </>
                    )}
                  </button>
                </div>
              </section>
            </div>

            {/* Right Column: Real-time Analysis Feed */}
            <div className="lg:col-span-7 flex flex-col h-full">
              <section className="bg-white/80 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex-1 flex flex-col relative overflow-hidden h-[600px] lg:h-auto">
                <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-600" />
                    Analysis Feed
                  </h2>
                  {connectionStatus === 'disconnected' && !isCreatingSession && (
                    <button 
                      onClick={createSession}
                      className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
                    >
                      <Loader2 className="w-3 h-3" /> Reconnect
                    </button>
                  )}
                </div>

                <div className="p-6 flex-1 overflow-y-auto space-y-4 scroll-smooth">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
                      <Sparkles className="w-10 h-10 opacity-50" />
                      <p>Connect and send content to see analysis results here.</p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div 
                        key={msg.id} 
                        className={`flex gap-3 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          msg.type === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-indigo-100 text-indigo-600'
                        }`}>
                          {msg.type === 'user' ? <User className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        </div>
                        <div className={`max-w-[80%] rounded-2xl p-4 ${
                          msg.type === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-600/20' 
                            : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-sm'
                        }`}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          <span className={`text-[10px] mt-2 block ${msg.type === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>
                            {msg.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                  {isAnalyzing && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </section>
            </div>
            
          </div>
        </div>
      </StaticWavyBackground>
    </div>
  );
};

export default ResumeAnalysis;