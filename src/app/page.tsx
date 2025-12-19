"use client";

import { useState, useRef, useEffect } from "react";

// Icons
const Icons = {
  Sparkles: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
  ),
  Code: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
  ),
  Play: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
  ),
  Layout: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>
  ),
  Settings: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  ExternalLink: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
  ),
  Refresh: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
  ),
  File: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
  ),
  Send: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
  ),
  User: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  ),
  Trash: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
  ),
  ArrowLeft: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
  )
};

interface Message {
  role: 'user' | 'assistant';
  content: string | any[];
}

interface Project {
  id: string;
  name: string;
  prompt: string;
  createdAt: string;
}

export default function Home() {
  const [view, setView] = useState<'home' | 'workspace'>('home');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  
  // Home State
  const [homeInput, setHomeInput] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Workspace State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'files'>('editor');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        setProjects(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch projects", e);
    }
  };

  const createProject = async () => {
    if (!homeInput.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: homeInput.trim(), prompt: homeInput.trim() })
      });
      if (res.ok) {
        const project = await res.json();
        setProjects(prev => [project, ...prev]);
        openProject(project, true);
        setHomeInput("");
      }
    } catch (e) {
      console.error("Failed to create project", e);
    } finally {
      setIsCreating(false);
    }
  };

  const deleteProject = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;
    
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== id));
      }
    } catch (e) {
      console.error("Failed to delete project", e);
    }
  };

  const openProject = async (project: Project, isNew = false) => {
    setCurrentProject(project);
    setView('workspace');
    setMessages([]);
    setResult(null);
    setSandboxId(null);
    
    // If new project, trigger the agent with the prompt
    if (isNew) {
      // Small delay to allow state update
      setTimeout(() => {
        handleSend(project.prompt, project.id);
      }, 100);
    } else {
      // Load state
      setLoading(true);
      try {
        const res = await fetch(`/api/projects/${project.id}/state`);
        if (res.ok) {
          const data = await res.json();
          if (data.history) {
             setMessages(data.history);
           }
           if (data.files) {
             setResult((prev: any) => ({ ...prev, files: data.files }));
           }
           if (data.meta && data.meta.sandboxId) {
            setSandboxId(data.meta.sandboxId);
            setResult((prev: any) => ({ 
               ...prev, 
               deployment: { 
                   sandboxId: data.meta.sandboxId,
                   endpoint: data.meta.endpoint 
               } 
            }));
          }
        }
      } catch (e) {
        console.error("Failed to load project state", e);
      } finally {
        setLoading(false);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input, projectId: string = currentProject?.id || "") => {
    if (!text.trim() || !projectId) return;
    
    const userMessage = text;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessage, agentId: projectId, sandboxId }),
      });
      
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last incomplete line in buffer
        buffer = lines.pop() || "";
        
        for (const line of lines) {
            if (!line.trim()) continue;
            try {
                const data = JSON.parse(line);
                
                if (data.type === 'message') {
                    const msg = data.message;
                    // Ignore the user message echo (unless it's a tool result)
                    const isToolResult = Array.isArray(msg.content) && msg.content[0]?.type === 'tool_result';
                    if (msg.role === 'user' && !isToolResult) {
                        continue;
                    }
                    setMessages(prev => [...prev, msg]);
                } else if (data.type === 'files') {
                     setResult((prev: any) => ({ ...prev, files: data.files }));
                } else if (data.type === 'deployment') {
                     setSandboxId(data.deployment.sandboxId);
                     setResult((prev: any) => ({ 
                         ...prev, 
                         deployment: { 
                             ...prev?.deployment, 
                             sandboxId: data.deployment.sandboxId,
                             endpoint: data.deployment.endpoint || prev?.deployment?.endpoint 
                         } 
                     }));
                } else if (data.error) {
                     setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error}` }]);
                }
            } catch (e) {
                console.error("Error parsing JSON line:", e);
            }
        }
      }

    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center py-20 px-4 font-sans text-[#334155]">
         <div className="w-full max-w-4xl flex flex-col gap-10">
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                 <Icons.Sparkles />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">What do you want to build?</h1>
              <p className="text-lg text-gray-500 max-w-xl">
                Describe your idea, and I&apos;ll help you turn it into a reality.
              </p>
            </div>

            <div className="w-full max-w-2xl mx-auto relative">
               <input 
                  type="text" 
                  value={homeInput}
                  onChange={(e) => setHomeInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && createProject()}
                  placeholder="e.g., A personal blog with markdown support..."
                  className="w-full px-6 py-5 text-lg rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  autoFocus
               />
               <button 
                  onClick={createProject}
                  disabled={!homeInput.trim() || isCreating}
                  className="absolute right-3 top-3 bottom-3 px-6 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
               >
                  {isCreating ? 'Creating...' : 'Start'}
               </button>
            </div>

            <div className="w-full max-w-4xl mt-10">
               <div className="flex items-center justify-between mb-6 px-2">
                  <h2 className="text-xl font-semibold text-gray-900">Your Projects</h2>
                  <span className="text-sm text-gray-500">{projects.length} projects</span>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projects.map(project => (
                    <div 
                      key={project.id}
                      onClick={() => openProject(project)}
                      className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all cursor-pointer relative"
                    >
                      <div className="flex justify-between items-start mb-3">
                         <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                           <Icons.Code />
                         </div>
                         <button 
                            onClick={(e) => deleteProject(e, project.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                         >
                            <Icons.Trash />
                         </button>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{project.name}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 h-10 mb-4">{project.prompt}</p>
                      <div className="text-xs text-gray-400 font-medium">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                  
                  {projects.length === 0 && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                       <p className="text-gray-400">No projects yet. Start by typing above!</p>
                    </div>
                  )}
               </div>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans text-[#334155]">
      {/* Sidebar */}
      <aside className="w-[70px] bg-white border-r border-gray-100 flex flex-col items-center py-6 gap-8 z-20 shadow-[2px_0_20px_rgba(0,0,0,0.02)]">
        <button onClick={() => setView('home')} className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-600 transition-colors">
          <Icons.ArrowLeft />
        </button>
        <nav className="flex flex-col gap-6">
          <button className="p-3 rounded-xl bg-blue-50 text-blue-600 transition-colors">
            <Icons.Layout />
          </button>
          <button className="p-3 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
            <Icons.Code />
          </button>
          <button className="p-3 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
            <Icons.Settings />
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg text-gray-900">{currentProject?.name || "Untitled Project"}</h1>
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-500 font-medium">Draft</span>
          </div>
          <div className="flex items-center gap-4">
            {result?.deployment && (
              <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Deployed
              </div>
            )}
            <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-lg shadow-gray-900/10">
              Export
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Panel: Chat & Files */}
          <div className="w-[400px] flex flex-col border-r border-gray-100 bg-white">
            
            {/* Tabs */}
            <div className="flex items-center border-b border-gray-100 px-2 shrink-0">
              <button 
                onClick={() => setActiveTab('editor')}
                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'editor' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                Chat
              </button>
              <button 
                onClick={() => setActiveTab('files')}
                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'files' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                Files
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative">
              {activeTab === 'editor' ? (
                <div className="flex flex-col h-full">
                  {/* Message List */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && (
                       <div className="text-center py-10 px-4">
                          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-500">
                            <Icons.Sparkles />
                          </div>
                          <h3 className="font-semibold text-gray-900 mb-2">How can I help you?</h3>
                          <p className="text-sm text-gray-500">I can generate code, deploy apps, and answer your programming questions.</p>
                       </div>
                    )}
                    
                    {messages.map((msg, idx) => {
                      const isToolResult = Array.isArray(msg.content) && msg.content[0]?.type === 'tool_result';
                      if (isToolResult) {
                          return (
                             <div key={idx} className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                                   <Icons.Code />
                                </div>
                                <div className="px-4 py-2.5 rounded-2xl text-sm bg-white border border-green-100 shadow-sm w-full max-w-[85%]">
                                   <div className="text-xs font-semibold text-green-700 mb-1">Tool Result</div>
                                   <pre className="text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap max-h-60">
                                     {typeof msg.content === 'object' && msg.content[0] ? (typeof msg.content[0].content === 'string' ? msg.content[0].content : JSON.stringify(msg.content[0].content, null, 2)) : ''}
                                   </pre>
                                </div>
                             </div>
                          );
                      }

                      return (
                      <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-gray-900 text-white' : 'bg-blue-100 text-blue-600'}`}>
                          {msg.role === 'user' ? <Icons.User /> : <Icons.Sparkles />}
                        </div>
                        <div className={`px-4 py-2.5 rounded-2xl text-sm max-w-[85%] leading-relaxed ${
                          msg.role === 'user' 
                            ? 'bg-gray-900 text-white rounded-tr-sm' 
                            : 'bg-gray-50 text-gray-700 border border-gray-100 rounded-tl-sm'
                        }`}>
                          {Array.isArray(msg.content) ? (
                            <div>
                                {msg.content.map((block: any, i: number) => {
                                    if (block.type === 'text') return <div key={i} className="whitespace-pre-wrap">{block.text}</div>;
                                    if (block.type === 'tool_use') return (
                                        <div key={i} className="bg-white border border-blue-100 rounded-lg p-3 my-2 shadow-sm">
                                            <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
                                                <Icons.Code />
                                                Using tool: {block.name}
                                            </div>
                                            <pre className="text-[10px] bg-blue-50/50 p-2 rounded text-blue-800 overflow-x-auto">
                                                {JSON.stringify(block.input, null, 2)}
                                            </pre>
                                        </div>
                                    );
                                    return null;
                                })}
                            </div>
                          ) : (
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                          )}
                        </div>
                      </div>
                      );
                    })}
                    
                    {loading && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                          <Icons.Sparkles />
                        </div>
                        <div className="bg-gray-50 px-4 py-3 rounded-2xl rounded-tl-sm border border-gray-100 flex items-center gap-2">
                           <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                           <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                           <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-4 border-t border-gray-100 bg-white">
                    <div className="relative">
                      <textarea
                        className="w-full pl-4 pr-12 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm text-gray-700 resize-none max-h-32 min-h-[50px]"
                        placeholder="Type a message..."
                        rows={1}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                      />
                      <button
                        onClick={() => handleSend()}
                        disabled={loading || !input.trim()}
                        className="absolute right-2 bottom-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                      >
                        <Icons.Send />
                      </button>
                    </div>
                    <p className="text-[10px] text-center text-gray-400 mt-2">
                      Press Enter to send, Shift + Enter for new line
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full overflow-y-auto p-4 space-y-3">
                   {result?.files ? (
                      result.files.map((f: any) => (
                          <div key={f.path} className="group border border-gray-200 rounded-lg overflow-hidden transition-all hover:shadow-md hover:border-blue-200">
                              <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center justify-between">
                                <div className="text-xs font-medium text-gray-700 font-mono flex items-center gap-2">
                                  <Icons.File />
                                  {f.path}
                                </div>
                                <span className="text-[10px] text-gray-400 uppercase tracking-wider">TSX</span>
                              </div>
                              <div className="bg-white p-0 overflow-x-auto">
                                <pre className="text-[10px] p-3 text-gray-600 font-mono leading-relaxed">
                                    {f.content.slice(0, 150)}...
                                </pre>
                              </div>
                          </div>
                      ))
                   ) : (
                      <div className="text-center py-10">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                          <Icons.Code />
                        </div>
                        <p className="text-sm text-gray-500">No code generated yet.</p>
                      </div>
                   )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Preview */}
          <div className="flex-1 bg-[#F8FAFC] p-6 flex flex-col overflow-hidden">
            <div className="flex-1 bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-200/60 overflow-hidden flex flex-col relative">
              
              {/* Browser Chrome */}
              <div className="h-10 bg-white border-b border-gray-100 flex items-center px-4 justify-between shrink-0">
                 <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400/80"></div>
                    </div>
                 </div>
                 <div className="flex-1 max-w-md mx-4 h-6 bg-gray-50 rounded-md flex items-center justify-center text-[10px] text-gray-400 font-mono">
                    {result?.deployment?.endpoint || "localhost:3000"}
                 </div>
                 <div className="flex items-center gap-3 text-gray-400">
                    <button className="hover:text-gray-600 transition-colors"><Icons.Refresh /></button>
                    {result?.deployment?.endpoint && (
                      <a href={result.deployment.endpoint} target="_blank" className="hover:text-blue-600 transition-colors">
                        <Icons.ExternalLink />
                      </a>
                    )}
                 </div>
              </div>

              {/* Iframe Area */}
              <div className="flex-1 relative bg-gray-50/50">
                 {result?.deployment?.endpoint ? (
                    <iframe 
                        src={result.deployment.endpoint} 
                        className="w-full h-full absolute inset-0 bg-white"
                        title="Preview"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 border border-gray-100">
                          <Icons.Play />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">Ready to Preview</h3>
                        <p className="text-sm text-gray-500 max-w-xs text-center">
                          Your generated application will appear here automatically.
                        </p>
                    </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
