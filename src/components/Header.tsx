import React from 'react';
import { UserProfile } from '../types';
import { 
  BarChart3, 
  Database, 
  Cpu, 
  Swords, 
  FlaskConical, 
  BookOpen, 
  Trophy,
  Building2,
  Zap,
  User,
  ShieldCheck
} from 'lucide-react';

export type TabType = 'lmi-index' | 'rankings' | 'registry' | 'eval-hub' | 'arena' | 'finetune-lab' | 'methodology' | 'institutional';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  modelsCount: number;
  verifiedCount: number;
  currentUser?: UserProfile | null;
  onOpenAuthModal?: () => void;
  onOpenNetlifyGroqModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setActiveTab,
  modelsCount,
  verifiedCount,
  currentUser,
  onOpenAuthModal,
  onOpenNetlifyGroqModal
}) => {
  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'lmi-index', label: 'Índice LMI', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'rankings', label: 'Rankings', icon: <Trophy className="w-3.5 h-3.5" />, badge: 'Oficial' },
    { id: 'registry', label: 'Model Registry', icon: <Database className="w-3.5 h-3.5" />, badge: `${modelsCount}` },
    { id: 'eval-hub', label: 'Evaluation Hub', icon: <Cpu className="w-3.5 h-3.5" />, badge: `${verifiedCount}` },
    { id: 'arena', label: 'Arena Pairwise', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'finetune-lab', label: 'Lab Fine-Tuning', icon: <FlaskConical className="w-3.5 h-3.5" /> },
    { id: 'institutional', label: 'Institucional & B2B', icon: <Building2 className="w-3.5 h-3.5" />, badge: 'Fase 7' },
    { id: 'methodology', label: 'Metodología', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="bg-[#F9F8F6] border-b-2 border-[#1A1A1A] text-[#1A1A1A] sticky top-0 z-50">
      {/* Editorial Top Masthead */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          
          {/* Logo & Platform Title */}
          <div className="flex flex-col cursor-pointer" onClick={() => setActiveTab('lmi-index')}>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block animate-pulse"></span>
              Project Infrastructure v1.0.4 · Standards & Certification
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif italic leading-none text-[#1A1A1A] tracking-tight mt-1">
              Latam AI Benchmark
            </h1>
          </div>

          {/* Right Metrics Display & Auth Button */}
          <div className="flex items-center gap-4 md:gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-[#1A1A1A]">
            
            {onOpenAuthModal && (
              <button
                onClick={onOpenAuthModal}
                className={`flex items-center gap-2 px-3 py-1.5 border text-[11px] font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${
                  currentUser
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-700 hover:bg-emerald-100'
                    : 'bg-[#1A1A1A] text-white border-[#1A1A1A] hover:bg-[#333333]'
                }`}
                title={currentUser ? `Sesión activa como ${currentUser.email}` : "Iniciar sesión con tu correo"}
              >
                {currentUser ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="truncate max-w-[120px] sm:max-w-[160px]">{currentUser.email}</span>
                  </>
                ) : (
                  <>
                    <User className="w-3.5 h-3.5 text-white" />
                    <span>Iniciar Sesión</span>
                  </>
                )}
              </button>
            )}

            {onOpenNetlifyGroqModal && (
              <button
                onClick={onOpenNetlifyGroqModal}
                className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-800 border border-orange-500/40 text-[11px] font-bold uppercase tracking-wider rounded transition-all shadow-sm cursor-pointer"
                title="Configurar y probar despliegue en Netlify con Groq LPU"
              >
                <Zap className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
                <span className="hidden sm:inline">Netlify + Groq LPU</span>
              </button>
            )}

            <div className="flex flex-col text-right">
              <span className="text-[10px] uppercase tracking-widest opacity-60 font-bold">Modelos Certificados</span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-[#1A1A1A]">
                {verifiedCount} <span className="text-xs font-normal opacity-50">/ {modelsCount}</span>
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[10px] uppercase tracking-widest opacity-60 font-bold">Alineación Regional</span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-[#1A1A1A]">94.2%</span>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="flex space-x-2 overflow-x-auto pt-5 pb-1 no-scrollbar border-t border-[#1A1A1A] mt-5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 border border-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_#1A1A1A]'
                    : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`ml-1 px-1.5 py-0.2 text-[9px] font-mono border ${
                    isActive ? 'bg-white text-[#1A1A1A] border-white' : 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

