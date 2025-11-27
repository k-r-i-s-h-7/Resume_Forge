import React, { useEffect, useRef, useState } from "react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface WebSocketMessage {
  content?: string;
  finish?: string;
  type?: string;
  resume_url?: string;
}

const Resumechat = ({ serverUrl = "ws://localhost:8000/ws" }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hello! I'm your AI resume builder assistant. I'll help you create a professional resume. Please share your skills, experience, education, and any other relevant information to get started!",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const wsRef = useRef<WebSocket | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentStreamingMessage, setCurrentStreamingMessage] = useState<string>("");
  const [currentMessageId, setCurrentMessageId] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [showResume, setShowResume] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  
  // Refs to track streaming state
  const accumulatedContentRef = useRef<string>("");
  const isStreamingRef = useRef<boolean>(false);

  useEffect(() => {
    // Open websocket connection
    const ws = new WebSocket(serverUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Connected to server");
    };

    ws.onmessage = (event) => {
      try {
        const data: WebSocketMessage = JSON.parse(event.data);
        
        // Handle typing indicators
        if (data.type === "typing_start") {
          setIsTyping(true);
          return;
        } else if (data.type === "typing_end") {
          setIsTyping(false);
          return;
        }

        // Handle resume URL
        if (data.resume_url) {
          setResumeUrl(data.resume_url);
          setShowResume(true);
          // Don't return here, let the content flow continue
        }

        // Handle streaming content
        if (data.content) {
          if (!isStreamingRef.current) {
            // Start of a new message stream
            isStreamingRef.current = true;
            accumulatedContentRef.current = "";
            const newMessageId = Date.now().toString();
            setCurrentMessageId(newMessageId);
            setIsTyping(true);
          }
          
          // Accumulate content
          accumulatedContentRef.current += data.content;
          
          // If this chunk has finish: "yes", complete the message
          if (data.finish === "yes") {
            completeStreamingMessage();
          } else {
            // Simulate streaming effect with progressive typing
            simulateTypingEffect(accumulatedContentRef.current);
          }
        }
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    };

    ws.onclose = () => {
      console.log("Connection closed");
      // Complete any ongoing streaming when connection closes
      if (isStreamingRef.current) {
        completeStreamingMessage();
      }
    };

    return () => {
      ws.close();
    };
  }, [serverUrl]);

  const completeStreamingMessage = () => {
    if (isStreamingRef.current && accumulatedContentRef.current) {
      // Add the complete message to the chat
      setMessages(prev => [...prev, {
        id: currentMessageId || Date.now().toString(),
        content: accumulatedContentRef.current,
        isUser: false,
        timestamp: new Date()
      }]);
      
      // Reset streaming state
      isStreamingRef.current = false;
      accumulatedContentRef.current = "";
      setCurrentStreamingMessage("");
      setCurrentMessageId(null);
      setIsTyping(false);
    }
  };

  const simulateTypingEffect = (fullContent: string) => {
    // Start with empty content and gradually reveal more
    let currentLength = currentStreamingMessage.length;
    const targetLength = fullContent.length;
    
    // Only update if we have more content to show
    if (targetLength > currentLength) {
      // Calculate how many characters to add (simulate typing speed)
      const charsToAdd = Math.min(2, targetLength - currentLength); // 2 chars at a time for realistic typing
      const newContent = fullContent.substring(0, currentLength + charsToAdd);
      setCurrentStreamingMessage(newContent);
      
      // If we're not at the target yet, schedule next update
      if (newContent.length < targetLength) {
        setTimeout(() => simulateTypingEffect(fullContent), 50 + Math.random() * 50); // Random typing speed
      }
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentStreamingMessage, isTyping]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      // Add user message immediately
      const userMessage: Message = {
        id: Date.now().toString(),
        content: text,
        isUser: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userMessage]);
      
      // Send to server
      wsRef.current.send(JSON.stringify({ content: text }));
      setInput('');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Get messages to display (including the currently streaming message)
  const getDisplayMessages = () => {
    const displayMessages = [...messages];
    
    // Add currently streaming message if it exists
    if (currentStreamingMessage && isStreamingRef.current) {
      displayMessages.push({
        id: currentMessageId || "streaming",
        content: currentStreamingMessage,
        isUser: false,
        timestamp: new Date()
      });
    }
    
    return displayMessages;
  };

  const toggleResumeView = () => {
    setShowResume(!showResume);
  };

  return (
    <div className={`flex padding h-screen bg-gradient-to-br from-slate-50 to-blue-50 ${showResume ? 'overflow-hidden' : ''}`}>
      {/* Chat Section */}
      <div className={`flex flex-col ${showResume ? 'w-1/2 border-r border-gray-200' : 'w-full'}`}>
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Resume Builder AI</h1>
                <p className="text-sm text-gray-500">Create your professional resume</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {resumeUrl && (
                <button
                  onClick={toggleResumeView}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{showResume ? 'Hide Resume' : 'Show Resume'}</span>
                </button>
              )}
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${wsRef.current?.readyState === WebSocket.OPEN ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-500">
                  {wsRef.current?.readyState === WebSocket.OPEN ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-6">
              {getDisplayMessages().map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start space-x-3 ${
                    message.isUser ? "flex-row-reverse space-x-reverse" : ""
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.isUser
                        ? "bg-gradient-to-r from-green-500 to-blue-500"
                        : "bg-gradient-to-r from-blue-500 to-purple-600"
                    }`}
                  >
                    {message.isUser ? (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-xl rounded-2xl px-4 py-3 shadow-sm ${
                      message.isUser
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-sm"
                        : "bg-white border border-gray-100 rounded-tl-sm"
                    } ${message.id === currentMessageId ? 'opacity-90' : ''}`}
                  >
                    <div className={`leading-relaxed ${message.isUser ? "text-white" : "text-gray-800"} prose prose-sm max-w-none`}>
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code: ({node, inline, className, children, ...props}) => {
                            if (inline) {
                              return (
                                <code className="bg-gray-100 rounded px-1 py-0.5 text-sm font-mono" {...props}>
                                  {children}
                                </code>
                              );
                            }
                            return (
                              <pre className="bg-gray-100 rounded-lg p-3 overflow-x-auto text-sm font-mono my-2">
                                <code {...props}>{children}</code>
                              </pre>
                            );
                          }
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                    <div
                      className={`flex items-center justify-between mt-2 pt-2 ${
                        message.isUser
                          ? "border-t border-blue-400"
                          : "border-t border-gray-100"
                      }`}
                    >
                      <span
                        className={`text-xs ${
                          message.isUser ? "text-blue-100" : "text-gray-500"
                        }`}
                      >
                        {message.isUser ? "You" : "AI Assistant"}
                      </span>
                      <span
                        className={`text-xs ${
                          message.isUser ? "text-blue-200" : "text-gray-400"
                        }`}
                      >
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && !isStreamingRef.current && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-sm text-gray-500">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Scroll anchor */}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200 p-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-end space-x-3">
              <div className="flex-1">
                <div className="relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                    placeholder="Share your skills, experience, education, and other details for your resume..."
                    className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 pr-12 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 min-h-[52px] max-h-32"
                    rows={1}
                    disabled={isStreamingRef.current}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 px-1">
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>Shift + Enter for new line</span>
                    <div className="flex items-center space-x-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${wsRef.current?.readyState === WebSocket.OPEN ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span>{wsRef.current?.readyState === WebSocket.OPEN ? 'Connected' : 'Disconnected'}</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{input.length}/4000</span>
                </div>
              </div>

              {/* Send Button */}
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isStreamingRef.current}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-2xl px-6 py-3 font-medium transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl disabled:hover:scale-100 disabled:hover:shadow-lg"
              >
                <div className="flex items-center space-x-2">
                  <span>Send</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center space-x-2 mt-3 px-1">
              <span className="text-xs text-gray-500 mr-2">Quick actions:</span>
              <button 
                onClick={() => sendMessage("I have 5 years of experience in software development with Python and JavaScript")}
                disabled={isStreamingRef.current}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 rounded-full transition-colors"
              >
                💼 Experience
              </button>
              <button 
                onClick={() => sendMessage("My skills include React, Node.js, Python, and AWS")}
                disabled={isStreamingRef.current}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 rounded-full transition-colors"
              >
                🛠️ Skills
              </button>
              <button 
                onClick={() => sendMessage("I have a Bachelor's degree in Computer Science from University")}
                disabled={isStreamingRef.current}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 rounded-full transition-colors"
              >
                🎓 Education
              </button>
              <button 
                onClick={() => sendMessage("I completed projects in web development and machine learning")}
                disabled={isStreamingRef.current}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 rounded-full transition-colors"
              >
                📁 Projects
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Preview Section */}
      {showResume && resumeUrl && (
        <div className="w-1/2 flex flex-col bg-white">
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Your Resume</h2>
                  <p className="text-sm text-gray-500">Generated PDF Preview</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>Download</span>
                </a>
                <button
                  onClick={toggleResumeView}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          
          {/* PDF Preview */}
          <div className="flex-1 bg-gray-100 p-4">
            <div className="h-full bg-white rounded-lg shadow-lg overflow-hidden">
              {resumeUrl ? (
                <iframe
                  src={resumeUrl}
                  className="w-full h-full border-0"
                  title="Resume Preview"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>Your resume will appear here once generated</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Resumechat;