
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Home, 
  Settings, 
  LayoutGrid, 
  History as HistoryIcon, 
  Moon, 
  Sun, 
  CheckCircle2, 
  AlertCircle,
  Copy,
  Download,
  Trash2,
  ChevronRight,
  Loader2,
  Plus,
  Radar,
  Briefcase,
  Zap,
  Users,
  Building2,
  ArrowRightLeft,
  Search,
  Image as ImageIcon,
  Sparkles,
  Camera,
  Palette,
  Send,
  Wand2
} from 'lucide-react';
import { TASK_DEFINITIONS, getIcon } from './constants';
import { AppTab, Client, HistoryItem, TaskDefinition } from './types';
import { generateTaskContent, generateImage } from './geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- RS Gold Standard Template ---
const RS_TEMPLATE = {
  sector: "Odontoiatria Premium / Estetica Dentale",
  zone: "Bologna e hinterland",
  idealClient: "Pazienti alto-spendenti (35-60 anni) interessati a riabilitazioni estetiche e implantologia avanzata",
  mainOffer: "Analisi Estetica del Sorriso 3D con simulazione immediata dei risultati",
  objective: "+30% accettazione preventivi complessi e 15 nuovi lead profilati/mese",
  competitors: "Grandi catene low-cost e cliniche generaliste locali"
};

// --- RS Logo Component (Stylized after the attached image) ---
const RSLogo: React.FC<{ size?: string }> = ({ size = "w-10 h-10" }) => (
  <div className={`${size} rs-logo shadow-lg`}>
    <span className="rs-logo-text">RS</span>
  </div>
);

// --- Helper Components ---

const SidebarItem: React.FC<{
  task: TaskDefinition;
  onClick: (t: TaskDefinition) => void;
  active?: boolean;
}> = ({ task, onClick, active }) => (
  <button
    onClick={() => onClick(task)}
    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
        : 'hover:bg-blue-800/40 text-blue-200'
    }`}
  >
    {getIcon(task.icon, "w-5 h-5")}
    <div className="text-left hidden lg:block">
      <div className="font-semibold text-sm leading-tight">{task.name}</div>
      <div className={`text-[10px] opacity-70 ${active ? 'text-blue-50' : 'text-blue-400'}`}>{task.frequency}</div>
    </div>
  </button>
);

const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
      {subtitle && <p className="text-blue-300/80">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.HOME);
  const [isDarkMode, setIsDarkMode] = useState(true); 

  // --- STATE WITH LOCALSTORAGE INITIALIZATION ---

  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem('agencyClients');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading clients from localStorage", e);
      return [];
    }
  });

  const [activeClientId, setActiveClientId] = useState<string | null>(() => {
    return localStorage.getItem('activeClientId');
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('taskHistory');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading history from localStorage", e);
      return [];
    }
  });

  // --- PERSISTENCE HOOKS ---

  useEffect(() => {
    localStorage.setItem('agencyClients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    if (activeClientId) {
      localStorage.setItem('activeClientId', activeClientId);
    } else {
      localStorage.removeItem('activeClientId');
    }
  }, [activeClientId]);

  useEffect(() => {
    localStorage.setItem('taskHistory', JSON.stringify(history));
  }, [history]);

  // --- OTHER STATE ---

  const activeClient = useMemo(() => 
    clients.find(c => c.id === activeClientId) || null
  , [clients, activeClientId]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskDefinition | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [outputImages, setOutputImages] = useState<string[]>([]);
  const [extraInput, setExtraInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [numPosts, setNumPosts] = useState(3);
  const [quickVisualValue, setQuickVisualValue] = useState('');

  // Form state for new/editing client
  const [editingClient, setEditingClient] = useState<Partial<Client> | null>(null);

  const openNewClientForm = () => {
    // Navighiamo alla tab Clienti per mostrare il modulo
    setActiveTab(AppTab.CLIENTS);
    
    // Se c'è un partner attivo e si chiama Roberto Stufa, proponiamo i suoi dati come base
    if (activeClient && activeClient.name.toLowerCase().includes("roberto stufa")) {
      setEditingClient({
        name: '', 
        sector: activeClient.sector,
        zone: activeClient.zone,
        idealClient: activeClient.idealClient,
        mainOffer: activeClient.mainOffer,
        objective: activeClient.objective,
        competitors: activeClient.competitors
      });
    } else {
      setEditingClient({ name: '', sector: '', zone: '', idealClient: '', mainOffer: '', objective: '', competitors: '' });
    }
  };

  const applyRSTemplate = () => {
    setEditingClient(prev => ({
      ...prev,
      ...RS_TEMPLATE
    }));
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient?.name) return;

    if (editingClient.id) {
      setClients(prev => prev.map(c => c.id === editingClient.id ? (editingClient as Client) : c));
    } else {
      const newClient: Client = {
        sector: '', zone: '', idealClient: '', mainOffer: '', objective: '', competitors: '',
        ...editingClient,
        id: Math.random().toString(36).substring(7),
        createdAt: Date.now(),
      } as Client;
      setClients(prev => [...prev, newClient]);
      if (!activeClientId) setActiveClientId(newClient.id);
    }
    setEditingClient(null);
    setActiveTab(AppTab.CLIENTS);
  };

  const handleGenerate = async (forcedTask?: TaskDefinition, forcedInput?: string) => {
    const taskToUse = forcedTask || selectedTask;
    const inputToUse = forcedInput !== undefined ? forcedInput : extraInput;

    if (!taskToUse || !activeClient) {
      if (!activeClient) {
        alert("Per favore, seleziona o crea un Partner dalla sezione 'Clienti'.");
        setActiveTab(AppTab.CLIENTS);
      }
      return;
    }
    setIsGenerating(true);
    setOutput(null);
    setOutputImages([]);
    
    try {
      const resultText = await generateTaskContent(taskToUse, activeClient, inputToUse, numPosts);
      setOutput(resultText);

      let generatedImages: string[] = [];
      
      if (taskToUse.id === 10 || taskToUse.id === 11 || taskToUse.id === 12) {
        const regex = /IMAGE_PROMPT:\s*(.*)/gi;
        let match;
        const imagePrompts: string[] = [];
        
        while ((match = regex.exec(resultText)) !== null) {
          if (match[1]) imagePrompts.push(match[1].trim());
        }

        const limit = taskToUse.id === 12 ? 1 : numPosts;
        const actualPrompts = imagePrompts.slice(0, limit);

        if (actualPrompts.length > 0) {
          const imageResults = await Promise.all(
            actualPrompts.map(prompt => generateImage(prompt).catch((err) => {
              console.error("Single image generation failed:", err);
              return '';
            }))
          );
          generatedImages = imageResults.filter(img => img !== '');
          setOutputImages(generatedImages);
        }
      }
      
      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(7),
        clientId: activeClient.id,
        timestamp: Date.now(),
        taskName: taskToUse.name,
        output: resultText,
        images: generatedImages.length > 0 ? generatedImages : undefined
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 100));
    } catch (error) {
      console.error(error);
      alert("Errore nella generazione strategica. Riprova tra pochi istanti.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickVisual = async (concept: string) => {
    if (!activeClient) {
      alert("Seleziona prima un Partner per generare visual contestualizzati.");
      setActiveTab(AppTab.CLIENTS);
      return;
    }
    const instantTask = TASK_DEFINITIONS.find(t => t.id === 12);
    if (!instantTask) return;
    
    setSelectedTask(instantTask);
    setActiveTab(AppTab.TASKS);
    setQuickVisualValue('');
    handleGenerate(instantTask, concept);
  };

  const copyToClipboard = () => {
    if (output) {
      const cleanOutput = output.replace(/IMAGE_PROMPT:.*\n?/gi, '');
      navigator.clipboard.writeText(cleanOutput);
      alert("Testo pulito copiato negli appunti!");
    }
  };

  const exportPDF = () => {
    const element = document.getElementById('output-render');
    if (!element) return;
    const opt = {
      margin: 1,
      filename: `RobertoStufa_${activeClient?.name}_${selectedTask?.name}_${new Date().toLocaleDateString()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    // @ts-ignore
    if (window.html2pdf) {
      // @ts-ignore
      window.html2pdf().from(element).set(opt).save();
    }
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const deleteClient = (id: string) => {
    if (confirm("Sei sicuro di voler eliminare questo partner e tutta la sua storia?")) {
      setClients(prev => prev.filter(c => c.id !== id));
      setHistory(prev => prev.filter(h => h.clientId !== id));
      if (activeClientId === id) setActiveClientId(null);
    }
  };

  const filteredHistory = useMemo(() => {
    let base = history;
    if (activeClientId) base = base.filter(h => h.clientId === activeClientId);
    if (searchQuery) base = base.filter(h => h.taskName.toLowerCase().includes(searchQuery.toLowerCase()) || h.output.toLowerCase().includes(searchQuery.toLowerCase()));
    return base;
  }, [history, activeClientId, searchQuery]);

  const statsData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toLocaleDateString('it-IT', { weekday: 'short' });
      const count = history.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate.toDateString() === date.toDateString();
      }).length;
      return { name: dateStr, tasks: count };
    });
    return last7Days;
  }, [history]);

  const dailyTasks = useMemo(() => {
    const today = new Date().getDay();
    return TASK_DEFINITIONS.filter(t => t.suggestedDay === today || t.suggestedDay === -1);
  }, []);

  const openVisualTask = () => {
    const visualTask = TASK_DEFINITIONS.find(t => t.id === 11);
    if (visualTask) {
      setSelectedTask(visualTask);
      setActiveTab(AppTab.TASKS);
      setOutput(null);
      setOutputImages([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0a192f] text-slate-100 transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-20 lg:w-72 bg-[#112240] border-r border-blue-900/30 p-6 sticky top-0 h-screen overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-3 mb-10 px-2 shrink-0">
          <RSLogo size="w-12 h-12" />
          <div className="hidden lg:block">
            <span className="font-bold text-lg tracking-tighter text-white uppercase italic leading-none">Roberto Stufa</span>
            <div className="text-[10px] text-blue-400 font-semibold tracking-widest mt-1 uppercase">Strategia di follow-up</div>
          </div>
        </div>

        {/* Action Button: Genera Immagini */}
        <div className="mb-6 px-2 hidden lg:block shrink-0">
           <button 
             onClick={openVisualTask}
             className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2 transition-all group"
           >
             <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
             Nuovo Visual AI
           </button>
        </div>

        {/* --- AI FAST STUDIO: Quick Visual Generator Section --- */}
        <div className="mb-10 px-2 hidden lg:block shrink-0 border-t border-b border-blue-900/20 py-8 bg-blue-900/5 rounded-3xl">
           <div className="text-[10px] font-black text-blue-400 uppercase mb-4 px-1 tracking-widest flex items-center gap-2">
             <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> 
             Studio Visual Rapido
           </div>
           <div className="relative group">
             <input 
              type="text" 
              placeholder="Esempio: Post odontoiatria laser..." 
              value={quickVisualValue}
              onChange={(e) => setQuickVisualValue(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && quickVisualValue.trim()) handleQuickVisual(quickVisualValue); }}
              className="w-full bg-[#0a192f] border border-blue-800/50 rounded-xl py-3.5 pl-4 pr-12 text-xs text-white placeholder:text-blue-400/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 transition-all shadow-inner"
             />
             <button 
              onClick={() => quickVisualValue.trim() && handleQuickVisual(quickVisualValue)}
              disabled={!quickVisualValue.trim()}
              className="absolute right-2 top-1.5 p-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white transition-all disabled:opacity-30 disabled:hover:bg-blue-600 shadow-md"
             >
               <Send className="w-3.5 h-3.5" />
             </button>
           </div>
           <p className="text-[9px] text-blue-700 font-bold mt-3 ml-1 uppercase tracking-tighter leading-tight italic">Genera istantaneamente via strategia partner attiva</p>
        </div>

        <div className="mb-6 lg:hidden flex flex-col items-center gap-4 shrink-0">
           <button onClick={openVisualTask} className="p-3 bg-blue-600 text-white rounded-xl shadow-lg"><Camera className="w-6 h-6" /></button>
           <button onClick={() => { setSelectedTask(TASK_DEFINITIONS.find(t => t.id === 12) || null); setActiveTab(AppTab.TASKS); }} className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg"><Sparkles className="w-6 h-6" /></button>
        </div>
        
        <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
          <div className="text-[10px] font-bold text-blue-400 uppercase mb-4 px-2 hidden lg:block tracking-widest opacity-60">Centro Operativo AI</div>
          {TASK_DEFINITIONS.filter(t => t.id !== 11 && t.id !== 12).map(task => (
            <SidebarItem 
              key={task.id} 
              task={task} 
              onClick={(t) => { setSelectedTask(t); setActiveTab(AppTab.TASKS); setOutput(null); setOutputImages([]); }} 
              active={selectedTask?.id === task.id && activeTab === AppTab.TASKS}
            />
          ))}
        </nav>

        <div className="pt-6 mt-6 border-t border-blue-900/30 shrink-0">
          <div className="flex items-center gap-3 p-3 rounded-xl text-blue-400 text-xs font-bold uppercase tracking-widest opacity-60 cursor-pointer hover:bg-blue-800/20 transition-all">
             <Settings className="w-4 h-4" /> 
             <span className="hidden lg:block">Impostazioni</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        
        {/* Header/Nav Tabs */}
        <header className="sticky top-0 z-30 bg-[#0a192f]/80 backdrop-blur-lg border-b border-blue-900/30 px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 md:hidden">
            <RSLogo size="w-10 h-10" />
            <span className="font-bold text-lg text-white uppercase italic tracking-tighter">RS Partner</span>
          </div>
          
          <nav className="flex bg-[#112240] p-1 rounded-full text-xs sm:text-sm font-medium overflow-x-auto max-w-full no-scrollbar">
            {[
              { id: AppTab.HOME, label: 'Dashboard', icon: Home },
              { id: AppTab.CLIENTS, label: 'Clienti', icon: Users },
              { id: AppTab.TASKS, label: 'Moduli AI', icon: LayoutGrid },
              { id: AppTab.HISTORY, label: 'Archivio', icon: HistoryIcon },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSelectedTask(null); setOutput(null); setOutputImages([]); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-blue-200/60 hover:text-white hover:bg-blue-800/30'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-4">
             {activeClient ? (
               <button 
                onClick={() => setActiveTab(AppTab.CLIENTS)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-900/40 text-blue-200 text-xs rounded-full border border-blue-700/50 hover:bg-blue-800 transition-colors"
               >
                 <Building2 className="w-3.5 h-3.5" /> 
                 <span className="font-bold">{activeClient.name}</span>
                 <ArrowRightLeft className="w-3 h-3 opacity-40" />
               </button>
             ) : (
               <div className="flex items-center gap-2 px-4 py-2 bg-amber-900/20 text-amber-400 text-xs rounded-full border border-amber-800/50">
                 <AlertCircle className="w-3.5 h-3.5" /> 
                 <span>Seleziona un Partner</span>
               </div>
             )}
          </div>
        </header>

        <div className="flex-1 p-6 lg:p-12 max-w-7xl mx-auto w-full">
          
          {/* TAB: HOME/DASHBOARD */}
          {activeTab === AppTab.HOME && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SectionHeader 
                title={`Centro Strategico ${activeClient ? `- ${activeClient.name}` : ''}`} 
                subtitle="Diamo alle PMI italiane il vantaggio competitivo del digitale." 
              />
              
              {!activeClient ? (
                <div className="bg-gradient-to-br from-blue-700 to-blue-900 p-10 sm:p-16 rounded-[3rem] text-white flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                  <div className="relative z-10 text-center md:text-left">
                    <h2 className="text-4xl font-extrabold mb-6 tracking-tight">Benvenuto Partner</h2>
                    <p className="text-blue-100 text-lg mb-10 max-w-xl italic font-medium leading-relaxed">
                      "Utilizziamo l'Intelligenza Artificiale per rendere il tuo business più forte, più veloce e più profittevole."
                    </p>
                    <button 
                      onClick={openNewClientForm}
                      className="px-10 py-4 bg-white text-blue-900 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-2xl flex items-center gap-3 mx-auto md:mx-0 text-lg"
                    >
                      <Plus className="w-6 h-6" /> Inizia con un Nuovo Partner
                    </button>
                  </div>
                  <div className="w-64 h-64 bg-black/30 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/10">
                    <RSLogo size="w-40 h-40" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="bg-[#112240] p-8 rounded-[2rem] shadow-xl border border-blue-900/30">
                      <h3 className="font-bold text-white mb-6 flex items-center gap-3 text-lg">
                        <Zap className="w-6 h-6 text-yellow-400" /> Focus del Giorno
                      </h3>
                      <div className="space-y-4">
                        {dailyTasks.map(t => (
                          <button 
                            key={t.id}
                            onClick={() => { setSelectedTask(t); setActiveTab(AppTab.TASKS); }}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-[#0a192f] hover:bg-blue-600 transition-all group border border-blue-900/20 hover:border-blue-400/50"
                          >
                            <div className="flex items-center gap-4">
                              <div className="p-3 bg-blue-900/50 rounded-xl group-hover:bg-white/20">{getIcon(t.icon, "w-5 h-5 text-blue-400 group-hover:text-white")}</div>
                              <span className="text-sm font-bold group-hover:text-white">{t.name}</span>
                            </div>
                            <ChevronRight className="w-5 h-5 text-blue-900 group-hover:text-white" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#112240] p-8 rounded-[2rem] shadow-xl border border-blue-900/30 lg:col-span-2">
                      <h3 className="font-bold text-white mb-8 text-lg">Analisi Attività Settimanale</h3>
                      <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={statsData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1d4ed833" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} stroke="#60a5fa" />
                            <YAxis axisLine={false} tickLine={false} fontSize={12} stroke="#60a5fa" />
                            <Tooltip 
                                cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                                contentStyle={{backgroundColor: '#112240', borderRadius: '16px', border: '1px solid #1d4ed8', boxShadow: '0 10px 30px -10px rgba(2,12,27,0.7)'}} 
                            />
                            <Bar dataKey="tasks" radius={[6, 6, 0, 0]} barSize={40}>
                              {statsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.tasks > 0 ? '#3b82f6' : '#112240'} stroke={entry.tasks > 0 ? 'none' : '#1d4ed833'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#112240] p-10 rounded-[2.5rem] shadow-xl border border-blue-900/30 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-[80px] -mb-32 -mr-32"></div>
                    <div className="lg:col-span-2">
                      <div className="flex items-center gap-4 mb-4">
                         <div className="p-3 bg-blue-600/20 rounded-2xl border border-blue-600/30">
                           <Briefcase className="w-8 h-8 text-blue-400" />
                         </div>
                         <div>
                           <h3 className="text-2xl font-bold text-white">Profilo Strategico</h3>
                           <p className="text-blue-400 text-sm font-semibold uppercase tracking-widest">{activeClient.name}</p>
                         </div>
                      </div>
                      <p className="text-blue-300/70 text-sm italic mb-8">Asset digitale monitorato attivamente.</p>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => { setEditingClient(activeClient); setActiveTab(AppTab.CLIENTS); }}
                          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm"
                        >
                          Ottimizza Profilo <Settings className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={openVisualTask}
                          className="px-6 py-2.5 bg-indigo-900/40 hover:bg-indigo-800 text-indigo-100 rounded-xl font-bold transition-all border border-indigo-700/50 flex items-center gap-2 text-sm"
                        >
                          Visual AI <Camera className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Settore Operativo</div>
                        <div className="font-bold text-white leading-tight">{activeClient.sector}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Obiettivo ROI</div>
                        <div className="font-bold text-white leading-tight">{activeClient.objective}</div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Target Audience</div>
                        <div className="font-bold text-white leading-tight line-clamp-2">{activeClient.idealClient}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Contenuti Archiviati</div>
                        <div className="font-bold text-white text-2xl">{history.filter(h => h.clientId === activeClient.id).length}</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB: CLIENTS */}
          {activeTab === AppTab.CLIENTS && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SectionHeader 
                title="Gestione Portfolio" 
                subtitle="Configura i parametri fondamentali per ogni azienda partner."
                action={
                  <button 
                    onClick={openNewClientForm}
                    className="flex items-center gap-3 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-bold shadow-xl hover:bg-blue-700 transition-all text-lg"
                  >
                    <Plus className="w-6 h-6" /> Nuovo Partner
                  </button>
                }
              />

              {editingClient && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                   <div className="bg-[#112240] w-full max-w-2xl p-10 rounded-[2.5rem] shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar border border-blue-900/50 relative">
                      
                      <button 
                        onClick={applyRSTemplate}
                        className="absolute top-10 right-10 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg hover:scale-105 transition-transform z-10"
                      >
                        <Sparkles className="w-4 h-4" /> Applica Modello Strategico RS
                      </button>

                      <div className="flex items-center gap-5 mb-10">
                        <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg">
                          <Building2 className="w-8 h-8" />
                        </div>
                        <h2 className="text-3xl font-extrabold text-white">{editingClient.id ? 'Modifica Partner' : 'Configura Nuovo Partner'}</h2>
                      </div>
                      
                      <form onSubmit={handleSaveClient} className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Ragione Sociale / Brand</label>
                          <input required type="text" placeholder="es. Pasticceria Artigianale Boni o Centro Estetico Sole" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={editingClient.name || ''} onChange={e => setEditingClient({...editingClient, name: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Settore Operativo</label>
                            <input required type="text" placeholder="es. Ristorazione, Edilizia, Estetica, Consulenza..." className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.sector || ''} onChange={e => setEditingClient({...editingClient, sector: e.target.value})} />
                          </div>
                          <div className="space-y-3">
                            <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Zona / Località</label>
                            <input required type="text" placeholder="es. Bologna e provincia, oppure 'Tutta Italia'" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.zone || ''} onChange={e => setEditingClient({...editingClient, zone: e.target.value})} />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Identikit Cliente Ideale</label>
                          <input required type="text" placeholder="es. Uomini 40-60 amanti delle auto d'epoca, o Famiglie locali" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.idealClient || ''} onChange={e => setEditingClient({...editingClient, idealClient: e.target.value})} />
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Offerta Principale (Core Offer)</label>
                          <input required type="text" placeholder="es. Analisi termografica gratuita, o 1° mese di prova a 1€" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.mainOffer || ''} onChange={e => setEditingClient({...editingClient, mainOffer: e.target.value})} />
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Obiettivo ROI / Finale</label>
                          <input required type="text" placeholder="es. 10 nuovi appuntamenti a settimana o +20% fatturato online" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.objective || ''} onChange={e => setEditingClient({...editingClient, objective: e.target.value})} />
                        </div>
                        <div className="space-y-3">
                          <label className="text-xs font-bold uppercase text-blue-400 tracking-widest">Concorrenti Principali</label>
                          <input required type="text" placeholder="es. Grandi store online o il negozio di fronte alla piazza" className="w-full p-4 rounded-2xl bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none" value={editingClient.competitors || ''} onChange={e => setEditingClient({...editingClient, competitors: e.target.value})} />
                        </div>
                        <div className="flex gap-6 pt-6">
                          <button type="button" onClick={() => setEditingClient(null)} className="flex-1 py-4 bg-blue-900/30 text-blue-200 rounded-2xl font-bold hover:bg-blue-900/50">Annulla</button>
                          <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-xl">Salva Strategia</button>
                        </div>
                      </form>
                   </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {clients.map(client => (
                  <div 
                    key={client.id}
                    className={`group bg-[#112240] p-8 rounded-[2.5rem] border-2 transition-all ${activeClientId === client.id ? 'border-blue-500 ring-4 ring-blue-500/10 shadow-2xl' : 'border-blue-900/20 shadow-lg hover:border-blue-400/50'}`}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-4 rounded-2xl ${activeClientId === client.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'bg-blue-900/40 text-blue-400'}`}>
                        <Building2 className="w-7 h-7" />
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setEditingClient(client)} className="p-2.5 bg-blue-900/40 hover:bg-blue-800 rounded-xl text-blue-400"><Settings className="w-4.5 h-4.5" /></button>
                        <button onClick={() => deleteClient(client.id)} className="p-2.5 bg-red-900/20 hover:bg-red-800 rounded-xl text-red-400"><Trash2 className="w-4.5 h-4.5" /></button>
                      </div>
                    </div>
                    <h3 className="text-2xl font-extrabold mb-2 line-clamp-1 text-white">{client.name}</h3>
                    <p className="text-[11px] text-blue-500 mb-8 font-black uppercase tracking-[0.2em]">{client.sector}</p>
                    
                    <div className="space-y-4 mb-10">
                       <div className="flex flex-col">
                         <span className="text-[10px] font-bold text-blue-600 uppercase mb-1">Target Client:</span>
                         <span className="font-semibold text-blue-100 line-clamp-1 text-sm">{client.idealClient}</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[10px] font-bold text-blue-600 uppercase mb-1">Operating Zone:</span>
                         <span className="font-semibold text-blue-100 text-sm">{client.zone}</span>
                       </div>
                    </div>

                    <button 
                      onClick={() => { setActiveClientId(client.id); setActiveTab(AppTab.HOME); }}
                      className={`w-full py-4 rounded-2xl font-bold transition-all ${activeClientId === client.id ? 'bg-blue-600 text-white shadow-xl' : 'bg-blue-900/40 hover:bg-blue-800 text-blue-200'}`}
                    >
                      {activeClientId === client.id ? 'Partner Attivo' : 'Seleziona Partner'}
                    </button>
                  </div>
                ))}

                {clients.length === 0 && (
                  <button 
                    onClick={openNewClientForm}
                    className="border-4 border-dashed border-blue-900/20 rounded-[2.5rem] p-16 flex flex-col items-center justify-center text-blue-800 hover:border-blue-500/50 hover:text-blue-500 transition-all group bg-[#112240]/50"
                  >
                    <Plus className="w-16 h-16 mb-6 group-hover:scale-110 transition-transform" />
                    <span className="font-black uppercase tracking-widest text-sm">Aggiungi Partner</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB: TASKS */}
          {activeTab === AppTab.TASKS && !selectedTask && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SectionHeader 
                title={`Strategia AI Operativa ${activeClient ? `per ${activeClient.name}` : ''}`} 
                subtitle="Seleziona un modulo operativo basato sull'IA di Gemini." 
              />
              
              {!activeClient ? (
                <div className="bg-amber-900/10 p-12 rounded-[2.5rem] border border-amber-800/40 text-center max-w-2xl mx-auto">
                  <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-6" />
                  <h3 className="text-2xl font-bold mb-4 text-white">Partner non rilevato</h3>
                  <p className="text-amber-200/60 mb-10 leading-relaxed">
                    Per attivare il motore AI operativo è necessario selezionare l'azienda partner su cui focalizzare l'analisi strategica.
                  </p>
                  <button onClick={() => setActiveTab(AppTab.CLIENTS)} className="px-10 py-4 bg-amber-600 text-white rounded-2xl font-bold hover:bg-amber-700 shadow-xl transition-colors text-lg">Vai alla gestione Partner</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {TASK_DEFINITIONS.filter(t => t.id !== 12).map(task => (
                    <button
                      key={task.id}
                      onClick={() => { setSelectedTask(task); setOutput(null); setOutputImages([]); }}
                      className="flex flex-col text-left bg-[#112240] p-8 rounded-[2rem] border border-blue-900/20 shadow-lg hover:shadow-2xl hover:border-blue-500/40 transition-all group relative overflow-hidden"
                    >
                      <div className="w-16 h-16 bg-blue-900/40 rounded-[1.25rem] flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform group-hover:bg-blue-600 group-hover:text-white">
                        {getIcon(task.icon, "w-8 h-8")}
                      </div>
                      <h3 className="font-extrabold text-xl mb-3 text-white group-hover:text-blue-400 transition-colors">{task.name}</h3>
                      <p className="text-sm text-blue-300/60 mb-8 flex-1 line-clamp-3 leading-relaxed">{task.description}</p>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 bg-blue-900/30 px-4 py-2 rounded-full self-start border border-blue-900/30">
                        {task.frequency}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TASK GENERATION VIEW */}
          {activeTab === AppTab.TASKS && selectedTask && (
            <div className="animate-in fade-in zoom-in-95 duration-300 space-y-10 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <button 
                  onClick={() => { setSelectedTask(null); setOutput(null); setOutputImages([]); }}
                  className="text-sm font-bold text-blue-500 hover:text-white flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-blue-900/40 transition-all"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" /> Torna alla Selezione Moduli
                </button>
                <div className="flex items-center gap-4">
                   <span className="text-xs font-black text-blue-700 uppercase tracking-widest">Asset: {activeClient?.name}</span>
                </div>
              </div>

              {!output && !isGenerating && (
                <div className="bg-[#112240] p-10 rounded-[2.5rem] shadow-2xl border border-blue-900/30">
                  <div className="flex items-center gap-6 mb-10">
                     <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl">
                       {getIcon(selectedTask.icon, "w-10 h-10")}
                     </div>
                     <div>
                       <h2 className="text-3xl font-extrabold text-white leading-none mb-2">{selectedTask.name}</h2>
                       <p className="text-blue-400 font-bold uppercase tracking-widest text-xs">{selectedTask.frequency}</p>
                     </div>
                  </div>
                  
                  <div className="mb-10 p-8 bg-[#0a192f] rounded-[2rem] border border-blue-900/50">
                    <h3 className="text-xs font-black uppercase text-blue-600 mb-3 tracking-[0.2em]">Strategia Operativa</h3>
                    <p className="text-blue-100/90 leading-relaxed text-lg">{selectedTask.description}</p>
                  </div>

                  {(selectedTask.id === 10 || selectedTask.id === 11) && (
                    <div className="mb-10 p-8 bg-blue-900/20 rounded-[2rem] border border-blue-700/30">
                       <label className="text-sm font-black text-blue-300 mb-6 block uppercase tracking-widest text-center">Volume Asset da Generare</label>
                       <div className="flex items-center justify-center gap-6">
                         {[1, 2, 3, 4, 5].map(n => (
                           <button 
                            key={n}
                            onClick={() => setNumPosts(n)}
                            className={`w-16 h-16 rounded-2xl font-black text-xl transition-all ${numPosts === n ? 'bg-blue-600 text-white shadow-2xl scale-110' : 'bg-[#0a192f] text-blue-800 border border-blue-900/50'}`}
                           >
                             {n}
                           </button>
                         ))}
                       </div>
                    </div>
                  )}
                  
                  <div className="space-y-4 mb-10">
                    <label className="text-xs font-black uppercase text-blue-600 tracking-widest px-1">Specifiche Addizionali</label>
                    <textarea 
                      placeholder={selectedTask.id === 12 ? "Descrivi l'idea dell'immagine da generare..." : "es. 'Includi la promo flash weekend' oppure 'Focus sull'urgenza per le ultime 24h'..."}
                      className="w-full p-6 rounded-[1.5rem] bg-[#0a192f] border border-blue-900/50 text-white focus:ring-2 focus:ring-blue-500 outline-none min-h-[160px] text-lg transition-all"
                      value={extraInput}
                      onChange={(e) => setExtraInput(e.target.value)}
                    />
                  </div>

                  <button 
                    onClick={() => handleGenerate()}
                    className="w-full py-6 ai-shimmer text-white rounded-[1.5rem] font-black text-xl hover:scale-[1.02] transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest"
                  >
                    <Zap className="w-8 h-8 fill-white" /> Attiva Motore Strategico
                  </button>
                </div>
              )}

              {isGenerating && (
                <div className="bg-[#112240] p-24 rounded-[3rem] shadow-2xl border border-blue-900/30 flex flex-col items-center justify-center text-center">
                  <div className="relative mb-10">
                    <div className="w-32 h-32 border-4 border-blue-600/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <RSLogo size="w-16 h-16" />
                    </div>
                  </div>
                  <h3 className="text-3xl font-extrabold text-white mb-4 tracking-tight">Il Partner AI sta analizzando i dati...</h3>
                  <p className="text-blue-400 font-medium animate-pulse text-lg">
                    {selectedTask.id === 10 || selectedTask.id === 11 || selectedTask.id === 12 ? `Creazione asset multimediali per ${activeClient?.name} in corso.` : `Ottimizzazione strategia ROI per ${activeClient?.name}.`}
                  </p>
                </div>
              )}

              {output && (
                <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-500">
                  <div className="flex gap-4 justify-end">
                    <button onClick={copyToClipboard} className="flex items-center gap-2 px-6 py-3 bg-[#112240] text-blue-200 rounded-xl border border-blue-900/50 hover:bg-blue-900 transition-colors shadow-xl font-bold uppercase tracking-widest text-xs">
                      <Copy className="w-4.5 h-4.5" /> Copia Risultato
                    </button>
                    <button onClick={exportPDF} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-2xl font-bold uppercase tracking-widest text-xs">
                      <Download className="w-4.5 h-4.5" /> Esporta PDF
                    </button>
                  </div>
                  
                  <div id="output-render" className="bg-white text-slate-900 p-10 sm:p-16 rounded-[3rem] shadow-2xl markdown-content overflow-hidden relative">
                     <div className="absolute top-0 right-0 p-10 opacity-10">
                        <RSLogo size="w-32 h-32" />
                     </div>
                     <div className="mb-12 pb-6 border-b border-slate-200 flex justify-between items-end relative z-10">
                        <div>
                          <h1 className="text-3xl font-black text-blue-900 tracking-tighter uppercase">{selectedTask.name}</h1>
                          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">Asset: {activeClient?.name} | {new Date().toLocaleDateString('it-IT')}</p>
                        </div>
                        <div className="text-right hidden sm:block">
                           <span className="text-[10px] font-black text-blue-900/30 uppercase tracking-[0.3em]">RS Strategia di follow-up</span>
                        </div>
                     </div>

                     {outputImages.length > 0 && (
                       <div className="mb-12 relative z-10">
                         <h3 className="flex items-center gap-3 mb-6 font-black uppercase tracking-widest text-blue-900 text-sm">
                           <Camera className="w-6 h-6 text-blue-600" /> Visual Assets Generati
                         </h3>
                         <div className={`grid gap-8 ${outputImages.length === 1 ? 'grid-cols-1 max-w-lg mx-auto' : 'grid-cols-1 sm:grid-cols-2'}`}>
                           {outputImages.map((img, idx) => (
                             <div key={idx} className="relative group overflow-hidden rounded-[2rem] shadow-2xl aspect-square border-8 border-slate-50">
                                <img src={img} alt={`Asset AI ${idx+1}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-8">
                                  <a href={img} download={`rs_asset_${idx+1}.png`} className="px-8 py-3 bg-white text-blue-900 rounded-2xl font-black shadow-2xl flex items-center gap-3 hover:scale-105 transition-transform uppercase tracking-widest text-sm">
                                    <Download className="w-5 h-5" /> Download HD
                                  </a>
                                </div>
                             </div>
                           ))}
                         </div>
                       </div>
                     )}

                     <div className="relative z-10 text-slate-800" dangerouslySetInnerHTML={{ __html: output
                        .replace(/IMAGE_PROMPT:.*\n?/gi, '') 
                        .split('\n').map(line => {
                       if (line.startsWith('### ')) return `<h3>${line.replace('### ', '')}</h3>`;
                       if (line.startsWith('- ')) return `<li>${line.replace('- ', '')}</li>`;
                       if (line.trim() === '') return '';
                       return `<p>${line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
                     }).join('\n').replace(/(<li>.*?<\/li>)+/g, '<ul>$&</ul>') }} />
                  </div>

                  <div className="flex justify-center pb-12">
                    <button onClick={() => { setOutput(null); setOutputImages([]); }} className="text-blue-500 font-black uppercase tracking-widest text-sm hover:text-white transition-colors underline-offset-8 hover:underline">Riesegui Analisi Strategica</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: HISTORY */}
          {activeTab === AppTab.HISTORY && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SectionHeader 
                title={`Database Strategico ${activeClient ? `- ${activeClient.name}` : 'Globale'}`} 
                subtitle="Tutta l'intelligenza prodotta per la tua agenzia digitale." 
              />
              
              <div className="flex flex-col sm:flex-row gap-6 mb-12">
                 <div className="relative flex-1">
                   <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-blue-600" />
                   <input 
                    type="text" 
                    placeholder="Ricerca avanzata nei contenuti..." 
                    className="w-full pl-14 pr-6 py-4 rounded-2xl bg-[#112240] border border-blue-900/50 text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all text-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                   />
                 </div>
                 <div className="flex items-center gap-4 bg-[#112240] px-6 py-4 rounded-2xl border border-blue-900/50">
                    <span className="text-xs font-black text-blue-600 uppercase tracking-widest">Partner:</span>
                    <select 
                      className="bg-transparent text-sm font-bold text-white outline-none cursor-pointer"
                      value={activeClientId || ''}
                      onChange={(e) => setActiveClientId(e.target.value || null)}
                    >
                      <option value="">Tutti i Partner</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                 </div>
              </div>
              
              {filteredHistory.length === 0 ? (
                <div className="bg-[#112240] p-24 rounded-[3rem] shadow-xl border border-blue-900/30 text-center">
                  <HistoryIcon className="w-20 h-20 text-blue-900/50 mx-auto mb-8" />
                  <p className="text-blue-400 font-bold text-xl uppercase tracking-widest">Archivio Vuoto</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredHistory.map(item => {
                    const client = clients.find(c => c.id === item.clientId);
                    return (
                      <div key={item.id} className="bg-[#112240] p-8 rounded-[2rem] shadow-lg border border-blue-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 hover:shadow-2xl transition-all hover:border-blue-500/30">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3 flex-wrap">
                             <span className="font-extrabold text-xl text-white">{item.taskName}</span>
                             <span className="text-[10px] bg-blue-600 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">
                               {client?.name || 'Partner Off'}
                             </span>
                             <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">
                               {new Date(item.timestamp).toLocaleString('it-IT')}
                             </span>
                          </div>
                          <div className="flex items-start gap-6">
                            {item.images && item.images.length > 0 && (
                              <div className="flex -space-x-4 shrink-0 mt-1">
                                {item.images.slice(0, 3).map((img, i) => (
                                  <img key={i} src={img} className="w-12 h-12 rounded-xl border-4 border-[#112240] object-cover shadow-2xl" />
                                ))}
                                {item.images.length > 3 && (
                                  <div className="w-12 h-12 rounded-xl border-4 border-[#112240] bg-blue-600 flex items-center justify-center text-[10px] font-black text-white">
                                    +{item.images.length - 3}
                                  </div>
                                )}
                              </div>
                            )}
                            <p className="text-sm text-blue-300/60 line-clamp-1 max-w-2xl leading-relaxed mt-1">{item.output.replace(/IMAGE_PROMPT:.*\n?/gi, '').substring(0, 150)}...</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => {
                              const task = TASK_DEFINITIONS.find(t => t.name === item.taskName);
                              if (task) {
                                if (item.clientId !== activeClientId) setActiveClientId(item.clientId);
                                setSelectedTask(task);
                                setOutput(item.output);
                                setOutputImages(item.images || []);
                                setActiveTab(AppTab.TASKS);
                              }
                            }}
                            className="p-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-xl"
                          >
                            <ChevronRight className="w-6 h-6" />
                          </button>
                          <button onClick={() => deleteHistoryItem(item.id)} className="p-3.5 bg-red-900/20 hover:bg-red-800 text-red-500 rounded-xl transition-all">
                            <Trash2 className="w-6 h-6" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <footer className="mt-auto p-10 border-t border-blue-900/20 text-center text-[10px] sm:text-sm text-blue-500 bg-[#0a192f]">
          <div className="flex flex-col items-center gap-4">
            <RSLogo size="w-10 h-10" />
            <p className="italic font-medium max-w-lg">"Nel digitale non conta solo esserci, conta come lo fai e chi hai al tuo fianco."</p>
            <div className="flex justify-center items-center gap-6 flex-wrap mt-4">
              <span className="font-black text-white uppercase tracking-widest text-xs">Roberto Stufa Strategia di follow-up</span>
              <span className="hidden sm:inline text-blue-900">|</span>
              <span className="font-bold">{clients.length} Aziende Partner Monitorate</span>
              <span className="hidden sm:inline text-blue-900">|</span>
              <a href="https://robertostufa.it" target="_blank" className="text-blue-600 hover:text-white transition-colors font-bold uppercase tracking-widest text-xs">Supporto Strategico</a>
            </div>
          </div>
        </footer>
      </main>

      {/* Mobile Navigation (Floating Bottom) */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#112240]/90 backdrop-blur-2xl border border-blue-800/50 px-6 py-4 rounded-full shadow-2xl flex items-center gap-8">
        <button onClick={() => { setActiveTab(AppTab.HOME); setSelectedTask(null); }} className={`p-2 rounded-xl transition-all ${activeTab === AppTab.HOME ? 'text-white bg-blue-600 shadow-lg' : 'text-blue-500'}`}><Home className="w-7 h-7" /></button>
        <button onClick={() => { setActiveTab(AppTab.CLIENTS); setSelectedTask(null); }} className={`p-2 rounded-xl transition-all ${activeTab === AppTab.CLIENTS ? 'text-white bg-blue-600 shadow-lg' : 'text-blue-500'}`}><Users className="w-7 h-7" /></button>
        <button onClick={() => { setActiveTab(AppTab.TASKS); setSelectedTask(null); }} className={`p-2 rounded-xl transition-all ${activeTab === AppTab.TASKS ? 'text-white bg-blue-600 shadow-lg' : 'text-blue-500'}`}><LayoutGrid className="w-7 h-7" /></button>
        <button onClick={() => { setActiveTab(AppTab.HISTORY); setSelectedTask(null); }} className={`p-2 rounded-xl transition-all ${activeTab === AppTab.HISTORY ? 'text-white bg-blue-600 shadow-lg' : 'text-blue-500'}`}><HistoryIcon className="w-7 h-7" /></button>
      </nav>
    </div>
  );
}
