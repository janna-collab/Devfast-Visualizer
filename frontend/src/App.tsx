'use client';

import React, { useState, useEffect } from 'react';
import { 
  Github, 
  Code, 
  Layers, 
  Search, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  Activity,
  BookOpen,
  Shield,
  Settings,
  AlertCircle,
  Loader2,
  FileText,
  Zap,
  Target,
  Info,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeRepository, queryCodebase, explainFile, login, register } from './services/geminiService';

// --- Types ---
interface User {
  name: string;
  email: string;
}

interface Component {
  name: string;
  layer: string;
  description: string;
  responsibilities: string[];
  relevantFiles: string[];
  modificationGuide: string;
  blastRadius?: string[];
}

interface DataFlow {
  from: string;
  to: string;
  description: string;
}

interface ImplementationTask {
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  suggestedSteps: string[];
}

interface RepoAnalysis {
  summary: string;
  projectIdea: string;
  components: Component[];
  dataFlow: DataFlow[];
  bottlenecks: string[];
  implementationTasks: ImplementationTask[];
}

// --- Components ---

const Graph = ({ data, onNodeClick }: { data: RepoAnalysis; onNodeClick: (node: string) => void }) => {
  return (
    <div className="relative w-full h-full bg-[#0d1117] overflow-hidden flex items-center justify-center p-20">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#30363d 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="relative flex flex-wrap justify-center gap-16 max-w-5xl">
        {data.components.map((comp, idx) => (
          <motion.div
            key={comp.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => onNodeClick(comp.name)}
            className="group relative cursor-pointer"
          >
            <div className="w-48 h-48 rounded-3xl bg-[#161b22] border border-[#30363d] p-6 flex flex-col items-center justify-center text-center shadow-2xl group-hover:border-gh-blue group-hover:shadow-gh-blue/10 transition-all">
              <div className="w-12 h-12 bg-gh-blue/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {comp.layer.toLowerCase().includes('front') ? <Target className="text-gh-blue w-6 h-6" /> : 
                 comp.layer.toLowerCase().includes('back') ? <Activity className="text-gh-blue w-6 h-6" /> : 
                 <Layers className="text-gh-blue w-6 h-6" />}
              </div>
              <h3 className="text-sm font-bold text-[#f0f6fc] mb-1 truncate w-full">{comp.name}</h3>
              <span className="text-[10px] font-mono uppercase tracking-widest text-gh-text-muted">{comp.layer}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'role-selection' | 'analyze-repository' | 'analysis'>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  
  // Auth state
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  // Analysis UI state
  const [sidebarTab, setSidebarTab] = useState<'overview' | 'project-overview' | 'architecture' | 'contribution' | 'feature-search' | 'developer' | 'health-analysis' | 'settings'>('overview');
  const [drillDownLevel, setDrillDownLevel] = useState<'overview' | 'component' | 'implementation'>('overview');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<ImplementationTask | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedUser = localStorage.getItem('devflow_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await login(email, password);
      const newUser = { name: response.email.split('@')[0], email: response.email };
      setUser(newUser);
      localStorage.setItem('devflow_user', JSON.stringify(newUser));
      localStorage.setItem('devflow_token', response.token);
      setView('role-selection');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await register(name, email, password);
      const newUser = { name: response.email.split('@')[0], email: response.email };
      setUser(newUser);
      localStorage.setItem('devflow_user', JSON.stringify(newUser));
      localStorage.setItem('devflow_token', response.token);
      setView('role-selection');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('devflow_user');
    setView('landing');
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeRepository(url);
      setAnalysis(data);
      setView('analysis');
    } catch (err: any) {
      setError(err.message || 'Failed to analyze repository');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = (nodeName: string) => {
    setSelectedNode(nodeName);
    setDrillDownLevel('component');
  };

  const handleBack = () => {
    if (drillDownLevel === 'implementation') setDrillDownLevel('component');
    else if (drillDownLevel === 'component') setDrillDownLevel('overview');
    else setView('analyze-repository');
  };

  const handleExplainFile = async (fileName: string) => {
    // In a real app, this would open a modal with the explanation
    alert(`Requesting explanation for: ${fileName}`);
  };

  if (!mounted) return null;

  let content;

  if (view === 'login' || view === 'signup') {
    content = (
      <div className="min-h-screen bg-gh-bg flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[340px] space-y-4"
        >
          <div className="flex flex-col items-center mb-6 text-[#f0f6fc]">
            <Github className="w-12 h-12 mb-4" />
            <h2 className="text-2xl font-light tracking-tight">Sign in to DevFlow</h2>
          </div>
          
          <div className="github-card">
            <form onSubmit={view === 'login' ? handleLogin : handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Username or email address</label>
                <input 
                  type="text" 
                  className="github-input w-full" 
                  value={view === 'login' ? email : name}
                  onChange={(e) => view === 'login' ? setEmail(e.target.value) : setName(e.target.value)}
                  required 
                />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm">Password</label>
                  {view === 'login' && <a href="#" className="text-xs text-gh-blue hover:underline">Forgot password?</a>}
                </div>
                <input 
                  type="password" 
                  className="github-input w-full" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              <button type="submit" className="github-btn-primary w-full py-1.5 mt-4">
                {view === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>
          </div>

          <div className="github-card border-gh-border p-4 text-center">
            <p className="text-sm">
              {view === 'login' ? "New to DevFlow? " : "Already have an account? "}
              <button 
                onClick={() => setView(view === 'login' ? 'signup' : 'login')}
                className="text-gh-blue hover:underline font-medium"
              >
                {view === 'login' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    );
  } else if (view === 'role-selection') {
    content = (
      <div className="min-h-screen bg-gh-bg flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl space-y-8"
        >
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight">How will you use DevFlow?</h2>
            <p className="text-gh-text-muted">Select your primary role to customize your experience.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={() => { setRole('developer'); setView('analyze-repository'); }}
              className="github-card p-8 text-left hover:border-gh-blue group transition-all"
            >
              <div className="w-12 h-12 bg-gh-blue/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-gh-blue/20 transition-colors">
                <Code className="text-gh-blue w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Code Specialist</h3>
              <p className="text-sm text-gh-text-muted">Deep analysis of logic, data flows, and impact assessment for direct contributions.</p>
            </button>

            <button 
              onClick={() => { setRole('manager'); setView('analyze-repository'); }}
              className="github-card p-8 text-left hover:border-gh-blue group transition-all"
            >
              <div className="w-12 h-12 bg-gh-green/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-gh-green/20 transition-colors">
                <Layers className="text-gh-green w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Architect / Lead</h3>
              <p className="text-sm text-gh-text-muted">High-level system health, bottlenecks, and organizational codebase overview.</p>
            </button>
          </div>
        </motion.div>
      </div>
    );
  } else if (view === 'analyze-repository') {
    content = (
      <div className="min-h-screen bg-gh-bg flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-gh-blue" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Analyze a repository</h2>
            <p className="text-gh-text-muted text-lg">Enter a public GitHub repository URL to begin the structural analysis.</p>
          </div>

          <form onSubmit={handleAnalyze} className="github-card p-6 space-y-6 shadow-2xl">
            <div className="space-y-3">
              <label className="block text-sm font-medium">Repository URL</label>
              <div className="relative group">
                <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gh-text-muted group-focus-within:text-gh-blue transition-colors" />
                <input 
                  type="text"
                  required
                  placeholder="https://github.com/owner/repo"
                  className="w-full bg-gh-header border border-gh-border rounded-md pl-10 pr-4 py-2.5 text-sm focus:border-gh-blue focus:ring-1 ring-gh-blue outline-none transition-all shadow-inner"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full github-btn-primary py-2.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Start Analysis
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <footer className="text-center pt-8">
            <button 
              onClick={() => setView('landing')}
              className="text-sm text-gh-text-muted hover:text-gh-blue flex items-center gap-2 mx-auto transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Return to landing page
            </button>
          </footer>
        </motion.div>
      </div>
    );
  } else if (view === 'landing') {
    content = (
      <div className="min-h-screen bg-gh-bg flex flex-col selection:bg-gh-blue/30 selection:text-white">
        <header className="fixed top-0 w-full z-50 bg-[#010409]/80 backdrop-blur-md border-b border-gh-border px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView('landing')}>
              <Github className="w-8 h-8 text-white" />
              <h1 className="text-lg font-semibold tracking-tight text-white">DevFlow Visualizer</h1>
            </div>
            <div className="flex items-center gap-6">
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gh-text-muted">
                <a href="#features" className="hover:text-gh-text transition-colors">Features</a>
                <a href="#about" className="hover:text-gh-text transition-colors">About</a>
              </nav>
              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-gh-blue/20 border border-gh-blue/30 flex items-center justify-center text-[10px] font-bold text-gh-blue uppercase">
                      {user.name[0]}
                    </div>
                    <span className="text-sm text-gh-text-muted font-medium hidden sm:block">{user.name}</span>
                  </div>
                  <button onClick={handleLogout} className="text-sm text-gh-text-muted hover:text-red-400 transition-colors">Logout</button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <button onClick={() => setView('login')} className="text-sm font-medium hover:text-gh-blue transition-colors cursor-pointer">Sign in</button>
                  <button onClick={() => setView('signup')} className="github-btn-primary !px-4 !py-1.5 text-sm cursor-pointer shadow-lg shadow-gh-green/10">Sign up</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="pt-32 p-8 flex-1">
          <div className="max-w-6xl mx-auto space-y-32">
            {/* Hero */}
            <section className="text-center space-y-10 py-16">
              <div className="space-y-6">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[clamp(2.5rem,8vw,5.5rem)] font-bold tracking-tighter leading-[1.1] text-white"
                >
                  Visualize architecture. <br />
                  <span className="text-gh-blue">Understand code faster.</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl md:text-2xl text-gh-text-muted max-w-2xl mx-auto font-light leading-relaxed"
                >
                  Instantly map any GitHub repository. Get AI-driven architecture analysis, impact assessment, and contribution guides.
                </motion.p>
              </div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <button 
                  onClick={() => setView(user ? 'analyze-repository' : 'login')}
                  className="github-btn-primary !px-8 !py-3 text-lg w-full sm:w-auto shadow-xl shadow-gh-green/20"
                >
                  Get started for free
                </button>
                <button className="github-btn-secondary !px-8 !py-3 text-lg w-full sm:w-auto">
                  View demo playground
                </button>
              </motion.div>
            </section>

            {/* Content Preview */}
            <section className="github-card !p-0 rounded-2xl overflow-hidden shadow-3xl bg-[#010409] border-[#30363d]/50">
               <div className="bg-[#161b22] border-b border-[#30363d] p-4 flex items-center justify-between">
                 <div className="flex gap-2">
                   <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                   <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                   <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                 </div>
                 <div className="text-xs text-gh-text-muted font-mono bg-gh-bg px-3 py-1 rounded border border-gh-border">architecture-analysis.sh</div>
                 <div className="w-12 h-1" />
               </div>
               <div className="h-[450px] bg-gh-bg flex items-center justify-center relative group p-12">
                 <div className="absolute inset-0 bg-blue-500/[0.02] group-hover:bg-blue-500/[0.04] transition-colors" />
                 <div className="relative text-center space-y-8">
                    <Layers className="w-32 h-32 text-gh-blue/10 mx-auto" />
                    <div className="space-y-2">
                      <div className="text-sm font-mono text-gh-text-muted opacity-60">Interactive visualization rendering...</div>
                      <div className="h-1.5 w-48 bg-gh-border rounded-full mx-auto overflow-hidden">
                        <div className="h-full w-1/3 bg-gh-blue rounded-full animate-progress" />
                      </div>
                    </div>
                 </div>
               </div>
            </section>
          </div>
        </main>
        
        <footer className="border-t border-gh-border p-12 bg-gh-header mt-32">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3 opacity-50">
              <Github className="w-5 h-5" />
              <span className="text-xs font-mono uppercase tracking-widest text-gh-text">DevFlow Visualizer v1.0.0</span>
            </div>
            <div className="flex gap-8 text-xs text-gh-text-muted font-medium">
              <a href="#" className="hover:text-gh-blue transition-colors">Privacy</a>
              <a href="#" className="hover:text-gh-blue transition-colors">Terms</a>
              <a href="#" className="hover:text-gh-blue transition-colors">Security</a>
              <a href="#" className="hover:text-gh-blue transition-colors">Status</a>
            </div>
          </div>
        </footer>
      </div>
    );
  } else if (view === 'analysis') {
    const activeComponent = analysis?.components.find(c => c.name === selectedNode);

    content = (
      <div className="min-h-screen bg-gh-bg flex overflow-hidden">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-gh-border bg-gh-header flex flex-col shrink-0">
          <div className="p-4 border-b border-gh-border">
            <div className="flex items-center gap-3">
              <Github className="w-6 h-6" />
              <span className="font-semibold text-sm">Analysis Panel</span>
            </div>
          </div>
          
          <nav className="flex-1 overflow-y-auto p-2 space-y-1">
            <button 
              onClick={() => { setSidebarTab('overview'); setDrillDownLevel('overview'); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${sidebarTab === 'overview' ? 'bg-gh-blue/10 text-gh-blue font-medium' : 'hover:bg-gh-header-secondary'}`}
            >
              <Activity className="w-4 h-4" />
              System Analysis
            </button>
            <button 
              onClick={() => { setSidebarTab('architecture'); setDrillDownLevel('overview'); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${sidebarTab === 'architecture' ? 'bg-gh-blue/10 text-gh-blue font-medium' : 'hover:bg-gh-header-secondary'}`}
            >
              <Layers className="w-4 h-4" />
              Visual Map
            </button>
            <button 
              onClick={() => { setSidebarTab('contribution'); setDrillDownLevel('overview'); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${sidebarTab === 'contribution' ? 'bg-gh-blue/10 text-gh-blue font-medium' : 'hover:bg-gh-header-secondary'}`}
            >
              <BookOpen className="w-4 h-4" />
              Contribution Guide
            </button>
            <div className="h-px bg-gh-border my-2 mx-2" />
            <button 
              onClick={() => { setSidebarTab('health-analysis'); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${sidebarTab === 'health-analysis' ? 'bg-gh-blue/10 text-gh-blue font-medium' : 'hover:bg-gh-header-secondary'}`}
            >
              <Shield className="w-4 h-4" />
              Health Score
            </button>
          </nav>

          <div className="p-4 border-t border-gh-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gh-blue/20 flex items-center justify-center text-[10px] font-bold text-gh-blue">
                {user?.name[0] || 'D'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">{user?.name || 'Developer'}</p>
                <p className="text-[10px] text-gh-text-muted truncate">Pro Plan</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden relative">
          {/* Top Bar / Breadcrumb */}
          <header className="h-14 border-b border-gh-border bg-gh-bg px-6 flex items-center justify-between z-10">
            <div className="flex items-center gap-4 text-sm">
              <button 
                onClick={handleBack}
                className="p-1.5 hover:bg-gh-header-secondary border border-gh-border rounded-md transition-colors"
                title="Back"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="h-4 w-px bg-gh-border" />
              <div className="flex items-center gap-2">
                <span className="font-semibold">{url.split('/').pop()}</span>
                <ChevronRight className="w-3 h-3 text-gh-text-muted" />
                <span className="text-gh-text-muted">{sidebarTab}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-gh-header border border-gh-border rounded-full text-[10px] font-mono">
                <div className="w-1.5 h-1.5 rounded-full bg-gh-green animate-pulse" />
                LIVE_CONNECTED
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-hidden relative">
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gh-bg/80 z-30 backdrop-blur-sm">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-gh-blue" />
                <p className="text-sm font-medium animate-pulse">Deconstructing Codebase...</p>
                <p className="text-[11px] text-gh-text-muted mt-2">Mapping dependencies via Gemini 3.1 Pro</p>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center bg-gh-bg z-30">
                <AlertCircle className="w-12 h-12 mb-4 text-red-500" />
                <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
                <p className="text-sm text-gh-text-muted max-w-md">{error}</p>
                <button onClick={() => setView('analyze-repository')} className="mt-8 github-btn-secondary px-6 py-2">Try Another Repository</button>
              </div>
            )}

            <AnimatePresence mode="wait">
              {analysis && sidebarTab === 'architecture' && drillDownLevel === 'overview' && (
                <motion.div 
                  key="graph-overview"
                  className="w-full h-full flex"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex-1">
                    <Graph data={analysis} onNodeClick={handleNodeClick} />
                  </div>
                  <aside className="w-[400px] border-l border-gh-border bg-gh-header p-8 overflow-y-auto">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Target className="w-5 h-5 text-gh-blue" />
                      Architecture Summary
                    </h2>
                    <div className="markdown-body text-sm mb-12">
                      <Markdown>{analysis.summary}</Markdown>
                    </div>

                    <div className="pt-8 border-t border-gh-border">
                      <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-gh-text-muted">System Hotspots</h3>
                      <div className="space-y-3">
                        {analysis.bottlenecks.map((b, i) => (
                          <div key={i} className="p-3 bg-red-500/5 border border-red-500/10 rounded-lg flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-xs text-red-400 font-medium">{b}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </aside>
                </motion.div>
              )}

              {analysis && sidebarTab === 'architecture' && drillDownLevel === 'component' && activeComponent && (
                <motion.div 
                   key="component-depth"
                   className="w-full h-full flex overflow-hidden"
                   initial={{ x: 50, opacity: 0 }}
                   animate={{ x: 0, opacity: 1 }}
                   exit={{ x: -50, opacity: 0 }}
                >
                  <div className="flex-1 overflow-y-auto p-12 bg-gh-bg">
                    <div className="max-w-4xl mx-auto">
                      <div className="flex items-center justify-between mb-12">
                        <div>
                          <div className="text-[10px] font-mono text-gh-blue uppercase tracking-[0.2em] mb-2">Deep-Dive Analysis</div>
                          <h2 className="text-4xl font-bold tracking-tight">{selectedNode}</h2>
                        </div>
                        <div className="px-4 py-1 bg-gh-header border border-gh-border rounded-full text-xs font-medium">
                          {activeComponent.layer}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <section className="space-y-8">
                          <div>
                            <h3 className="text-sm font-bold text-gh-text-muted uppercase tracking-widest mb-4">Description</h3>
                            <p className="text-base leading-relaxed">{activeComponent.description}</p>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-gh-text-muted uppercase tracking-widest mb-4">Responsibilities</h3>
                            <ul className="space-y-3">
                              {activeComponent.responsibilities.map((r, i) => (
                                <li key={i} className="flex gap-3 text-sm">
                                  <div className="w-5 h-5 rounded bg-gh-header flex items-center justify-center shrink-0 text-[10px] font-bold">{i+1}</div>
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </section>

                        <section className="space-y-8">
                          <div>
                            <h3 className="text-sm font-bold text-gh-text-muted uppercase tracking-widest mb-4">Relevant Files</h3>
                            <div className="space-y-2">
                              {activeComponent.relevantFiles.map(file => (
                                <div 
                                  key={file} 
                                  onClick={() => handleExplainFile(file)}
                                  className="group flex items-center justify-between p-3 bg-gh-header border border-gh-border rounded-lg hover:border-gh-blue transition-all cursor-pointer"
                                >
                                  <div className="flex items-center gap-3">
                                    <FileText className="w-4 h-4 text-gh-text-muted" />
                                    <span className="text-xs font-mono truncate max-w-[200px]">{file}</span>
                                  </div>
                                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all text-gh-blue" />
                                </div>
                              ))}
                            </div>
                          </div>
                          {activeComponent.blastRadius && activeComponent.blastRadius.length > 0 && (
                            <div className="p-5 bg-gh-header border border-gh-border rounded-xl">
                              <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Zap className="w-3 h-3" />
                                Impact Awareness
                              </h3>
                              <div className="flex flex-wrap gap-2">
                                {activeComponent.blastRadius.map(comp => (
                                  <span key={comp} className="px-2 py-1 bg-gh-bg border border-gh-border text-[9px] font-mono rounded-md uppercase">
                                    {comp}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </section>
                      </div>
                    </div>
                  </div>
                  <aside className="w-[400px] border-l border-gh-border bg-gh-header p-8 overflow-y-auto">
                    <h2 className="text-sm font-bold mb-6 uppercase tracking-widest text-gh-text-muted flex items-center gap-2">
                      <Code className="w-4 h-4 text-gh-blue" />
                      Modification Guide
                    </h2>
                    <div className="markdown-body text-xs">
                      <Markdown>{activeComponent.modificationGuide}</Markdown>
                    </div>
                  </aside>
                </motion.div>
              )}

              {/* Default Overview State */}
              {analysis && sidebarTab === 'overview' && (
                 <motion.div 
                   key="main-overview" 
                   className="p-12 overflow-y-auto w-full h-full"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                 >
                    <div className="max-w-4xl mx-auto space-y-12">
                      <section>
                         <h2 className="text-3xl font-bold tracking-tight mb-8">System Essence</h2>
                         <div className="github-card p-10 bg-gh-header border-gh-border border-l-4 border-l-gh-blue">
                           <div className="markdown-body text-lg font-light leading-relaxed italic">
                             <Markdown>{analysis.projectIdea}</Markdown>
                           </div>
                         </div>
                      </section>

                      <section>
                        <h3 className="text-sm font-bold text-gh-text-muted uppercase tracking-widest mb-6">Structural Breakdown</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                           <div className="github-card p-6">
                              <div className="text-2xl font-bold text-gh-blue mb-1">{analysis.components.length}</div>
                              <div className="text-xs text-gh-text-muted uppercase tracking-widest">Components</div>
                           </div>
                           <div className="github-card p-6">
                              <div className="text-2xl font-bold text-gh-green mb-1">{analysis.dataFlow.length}</div>
                              <div className="text-xs text-gh-text-muted uppercase tracking-widest">Data Paths</div>
                           </div>
                           <div className="github-card p-6">
                              <div className="text-2xl font-bold text-red-400 mb-1">{analysis.bottlenecks.length}</div>
                              <div className="text-xs text-gh-text-muted uppercase tracking-widest">Risk Zones</div>
                           </div>
                        </div>
                      </section>

                      <section className="pt-8 border-t border-gh-border">
                        <div className="flex items-center justify-between mb-8">
                           <h3 className="text-xl font-bold">Suggested Roadmap</h3>
                           <Plus className="w-5 h-5 text-gh-text-muted" />
                        </div>
                        <div className="space-y-4">
                           {analysis.implementationTasks.map((task, idx) => (
                             <div key={idx} className="github-card p-6 hover:border-gh-blue transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                   <div>
                                      <h4 className="text-base font-bold group-hover:text-gh-blue transition-colors">{task.title}</h4>
                                      <p className="text-sm text-gh-text-muted mt-1">{task.description}</p>
                                   </div>
                                   <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                                     task.difficulty === 'Easy' ? 'border-gh-green/30 text-gh-green bg-gh-green/5' :
                                     task.difficulty === 'Medium' ? 'border-gh-blue/30 text-gh-blue bg-gh-blue/5' :
                                     'border-red-500/30 text-red-500 bg-red-500/5'
                                   }`}>
                                     {task.difficulty}
                                   </span>
                                </div>
                                <button 
                                  onClick={() => { setSelectedTask(task); setDrillDownLevel('implementation'); }}
                                  className="text-xs font-semibold text-gh-blue hover:underline flex items-center gap-2"
                                >
                                  View Step-by-Step Plan <ArrowRight className="w-3 h-3" />
                                </button>
                             </div>
                           ))}
                        </div>
                      </section>
                    </div>
                 </motion.div>
              )}

              {analysis && drillDownLevel === 'implementation' && selectedTask && (
                 <motion.div 
                   key="task-implementation"
                   className="w-full h-full p-12 overflow-y-auto bg-gh-bg"
                   initial={{ x: 50, opacity: 0 }}
                   animate={{ x: 0, opacity: 1 }}
                   exit={{ x: -50, opacity: 0 }}
                 >
                    <div className="max-w-3xl mx-auto">
                       <button onClick={handleBack} className="flex items-center gap-2 text-sm text-gh-text-muted hover:text-gh-blue mb-8 transition-colors">
                          <ChevronLeft className="w-4 h-4" /> Back to Analysis
                       </button>

                       <div className="mb-12">
                          <span className="text-[10px] font-mono text-gh-blue uppercase tracking-widest mb-2 block">Implementation Path</span>
                          <h2 className="text-4xl font-bold tracking-tight mb-4">{selectedTask.title}</h2>
                          <p className="text-lg text-gh-text-muted leading-relaxed">{selectedTask.description}</p>
                       </div>

                       <div className="space-y-6">
                          {selectedTask.suggestedSteps.map((step, i) => (
                            <div key={i} className="github-card p-8 group hover:border-gh-blue/50 transition-all flex gap-6">
                               <div className="w-10 h-10 rounded-full bg-gh-header border border-gh-border flex items-center justify-center shrink-0 font-bold text-gh-blue group-hover:bg-gh-blue group-hover:text-white transition-all">
                                 {i + 1}
                               </div>
                               <div className="pt-1">
                                  <div className="markdown-body text-sm leading-relaxed">
                                     <Markdown>{step}</Markdown>
                                  </div>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                 </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    );
  }

  return <div>{content}</div>;
}
