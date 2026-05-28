import { useState, useEffect } from 'react';
import { 
  Settings2, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  Gift, 
  Info, 
  Sparkles,
  Users,
  Tv,
  ExternalLink,
  BookOpen,
  CheckCircle2
} from 'lucide-react';

import { Participant, Prize, DrawHistoryEntry, DrawSettings } from './types';
import { DEFAULT_PARTICIPANTS, DEFAULT_PRIZES } from './utils/presets';
import { playConfigSound, playResetSound } from './utils/audio';

import DrawingBoard from './components/DrawingBoard';
import ConfigurationPanel from './components/ConfigurationPanel';
import ConfettiEffect from './components/ConfettiEffect';

export default function App() {
  // 1. Core lists & settings state (initialized from localStorage with beautiful defaults)
  const [participants, setParticipants] = useState<Participant[]>(() => {
    const saved = localStorage.getItem('sorteio_participants');
    return saved ? JSON.parse(saved) : DEFAULT_PARTICIPANTS;
  });

  const [prizes, setPrizes] = useState<Prize[]>(() => {
    const saved = localStorage.getItem('sorteio_prizes');
    return saved ? JSON.parse(saved) : DEFAULT_PRIZES;
  });

  const [history, setHistory] = useState<DrawHistoryEntry[]>(() => {
    const saved = localStorage.getItem('sorteio_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<DrawSettings>(() => {
    const saved = localStorage.getItem('sorteio_settings');
    return saved ? JSON.parse(saved) : {
      allowRepeatedWinners: false,
      soundEnabled: true,
      confettiEnabled: true,
      animationSeconds: 5
    };
  });

  const [prizeDrawEnabled, setPrizeDrawEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('sorteio_prize_draw_enabled');
    return saved ? JSON.parse(saved) === 'true' : true;
  });

  // UI state
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  // 2. Persist states in localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('sorteio_participants', JSON.stringify(participants));
  }, [participants]);

  useEffect(() => {
    localStorage.setItem('sorteio_prizes', JSON.stringify(prizes));
  }, [prizes]);

  useEffect(() => {
    localStorage.setItem('sorteio_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('sorteio_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('sorteio_prize_draw_enabled', JSON.stringify(prizeDrawEnabled ? 'true' : 'false'));
  }, [prizeDrawEnabled]);

  // Handle Confetti Timeout
  useEffect(() => {
    if (confettiActive) {
      const timer = setTimeout(() => {
        setConfettiActive(false);
      }, 6000); // confetti lasts 6 seconds
      return () => clearTimeout(timer);
    }
  }, [confettiActive]);

  // 3. Drawing Completion Callback
  const handleDrawSuccess = (winnerName: string, prizeName?: string, excludeWinnerFromList?: boolean) => {
    // A. Deduct 1 unit from active prize quantity (if drawing with prizes and valid)
    if (prizeDrawEnabled && prizeName) {
      setPrizes((prevPrizes) => {
        return prevPrizes.map((p) => {
          if (p.name === prizeName) {
            const nextQty = Math.max(0, p.quantity - 1);
            return { ...p, quantity: nextQty };
          }
          return p;
        }).filter(p => p.quantity > 0 || !settings.allowRepeatedWinners); // can clean or keep
      });
    }

    // B. Record Winner in History
    const now = new Date();
    const timestampStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + 
      ' - ' + now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    const newHistoryEntry: DrawHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      winner: winnerName,
      prize: prizeName,
      timestamp: timestampStr
    };

    setHistory((prev) => [...prev, newHistoryEntry]);

    // C. Remove participant from roster to prevent repeat wins if requested or configured
    if (excludeWinnerFromList || !settings.allowRepeatedWinners) {
      setParticipants((prevList) => prevList.filter((p) => p.name !== winnerName));
    }

    // D. Trigger Confetti
    if (settings.confettiEnabled) {
      setConfettiActive(true);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Tem certeza que deseja apagar todo o histórico de sorteados?')) {
      setHistory([]);
      playResetSound();
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-black text-neutral-200 font-sans flex flex-col relative overflow-x-hidden selection:bg-orange-500 selection:text-black">
      
      {/* 1. VISUAL CONFETTI CONTAINER */}
      <ConfettiEffect active={confettiActive} />

      {/* Grid Pattern Mesh Visual Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111111_1px,transparent_1px),linear-gradient(to_bottom,#111111_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* TOP GLOW gradient */}
      <div className="absolute top-0 inset-x-0 h-[300px] bg-gradient-to-b from-orange-500/10 to-transparent pointer-events-none" />

      {/* Header Bar */}
      <header className="relative z-10 border-b border-orange-500/10 bg-neutral-950/80 backdrop-blur-md px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-500 p-2 text-black shadow-[0_0_15px_rgba(249,115,22,0.4)]">
              <Sparkles className="h-5 w-5 fill-current stroke-[2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black font-display tracking-tight text-white uppercase flex items-center gap-1.5 leading-none">
                Sorteio <span className="text-orange-500">Premium</span>
              </h1>
              <p className="text-[10px] sm:text-xs text-neutral-400 font-mono tracking-widest mt-0.5 uppercase">
                Roda de Nomes & Prêmios
              </p>
            </div>
          </div>

          {/* Quick Control Badges */}
          <div className="flex items-center gap-2">
            
            {/* Quick sound switch */}
            <button
              id="header-sound-toggle"
              onClick={() => {
                setSettings({ ...settings, soundEnabled: !settings.soundEnabled });
                try { playConfigSound(); } catch (e) {}
              }}
              title={settings.soundEnabled ? 'Desativar Sons' : 'Ativar Sons'}
              className="p-2 rounded-xl border border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-orange-400 hover:border-orange-500/20 hover:bg-neutral-900 transition-all cursor-pointer"
            >
              {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Quick Help Popover Button */}
            <button
              id="header-help-toggle"
              onClick={() => {
                setIsHelpOpen(true);
                if (settings.soundEnabled) playConfigSound();
              }}
              className="p-2 rounded-xl border border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-orange-400 hover:border-orange-500/20 hover:bg-neutral-900 transition-all cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Settings Slide Opener Link */}
            <button
              id="header-config-toggle"
              onClick={() => {
                setIsConfigOpen(true);
                if (settings.soundEnabled) playConfigSound();
              }}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-orange-400 hover:text-orange-300 border border-orange-500/20 hover:border-orange-500/30 font-semibold text-xs tracking-wide uppercase transition-all cursor-pointer"
            >
              <Settings2 className="h-4 w-4 animate-spin-slow text-orange-500" />
              <span className="hidden xs:inline">Configurar</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. THE MAIN SHOWCASE (CENTRAL DRAWING STAGE) */}
      <main className="flex-1 flex flex-col justify-center py-8 z-10">
        
        {/* If roster is empty, kindly suggest user to add names */}
        {participants.length === 0 && (
          <div id="onboarding-guide-card" className="max-w-md w-full mx-auto p-6 rounded-2xl border border-orange-500/20 bg-neutral-950/80 backdrop-blur-sm shadow-xl text-center mb-6 animate-fadeIn">
            <div className="flex justify-center mb-3 text-orange-500">
              <Info className="h-8 w-8 text-inherit" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Configure o seu Sorteio!</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-4">
              Não há participantes ativos na urna. Clique no botão de configuração abaixo para colar seus nomes, criar prêmios incríveis ou carregar uma lista de exemplo!
            </p>
            <button
              id="btn-onboarding-open"
              onClick={() => {
                setIsConfigOpen(true);
                if (settings.soundEnabled) playConfigSound();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-500 py-2.5 px-4 text-xs font-semibold text-white shadow-lg transition-colors cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5" /> Adicionar Participantes
            </button>
          </div>
        )}

        {/* Premium interactive visualizer board */}
        <DrawingBoard
          participants={participants}
          prizes={prizes}
          onDrawSuccess={handleDrawSuccess}
          onClearParticipants={() => {
            if (window.confirm('Deseja limpar todos os participantes ativos da urna?')) {
              setParticipants([]);
              playResetSound();
            }
          }}
          settings={settings}
          prizeDrawEnabled={prizeDrawEnabled && prizes.length > 0}
          historyCount={history.length}
          openConfig={() => setIsConfigOpen(true)}
        />
      </main>

      {/* Page Footer branding disclaimer */}
      <footer className="z-10 py-6 border-t border-orange-500/5 bg-black/60 backdrop-blur text-center text-[11px] text-neutral-500 font-mono tracking-wider uppercase">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>
            Sorteador de Nomes e Prêmios © {new Date().getFullYear()} • Modo Escuro Laranja & Preto
          </span>
          <div className="flex items-center gap-4">
            <button
              id="footer-config-anchor"
              onClick={() => setIsConfigOpen(true)}
              className="hover:text-orange-500 transition-colors cursor-pointer"
            >
              Urgência de Ajustes
            </button>
            <span>|</span>
            <button
              id="footer-help-anchor"
              onClick={() => setIsHelpOpen(true)}
              className="hover:text-orange-500 transition-colors cursor-pointer"
            >
              Como Funciona?
            </button>
          </div>
        </div>
      </footer>

      {/* 3. SLIDEOUT SETTINGS DRAWER */}
      <ConfigurationPanel
        participants={participants}
        setParticipants={setParticipants}
        prizes={prizes}
        setPrizes={setPrizes}
        history={history}
        clearHistory={handleClearHistory}
        settings={settings}
        setSettings={setSettings}
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        prizeDrawEnabled={prizeDrawEnabled}
        setPrizeDrawEnabled={setPrizeDrawEnabled}
      />

      {/* 4. HELP GUIDE MODAL */}
      {isHelpOpen && (
        <div 
          id="help-modal-backdrop" 
          onClick={() => setIsHelpOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
        >
          <div 
            id="help-modal-card"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-orange-500/30 bg-neutral-950 p-6 shadow-2xl relative animate-scaleUp"
          >
            <div className="flex items-center gap-2 mb-4 text-orange-500 border-b border-orange-500/15 pb-3">
              <BookOpen className="h-5 w-5 shrink-0" />
              <h3 className="font-bold text-white text-base">Como usar o Sorteador?</h3>
            </div>

            <div className="space-y-4 text-xs text-neutral-300 leading-relaxed">
              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Lista de Participantes:</strong> Clique em <strong className="text-white">CONFIGURAR</strong> no topo direito para colar ou editar sua lista de nomes participantes. Você também pode preencher com listas pré-prontas (como números de 1 a 100).
                </p>
              </div>

              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Distribuição de Prêmios:</strong> Ative o sorteio por prêmios na aba de Prêmios. Cadastre os prêmios disponíveis (como celulares, computadores, etc.) e sua respectiva quantidade de estoque.
                </p>
              </div>

              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <p>
                  <strong>O Sorteio:</strong> Escolha o prêmio da vez (se ativado) na tela principal e aperte <strong className="text-white">COMEÇAR SORTEIO</strong>. A roleta horizontal fará o giro com efeitos mecânicos até decretar o ganhador!
                </p>
              </div>

              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Sem Repetição ou Re-sorteio:</strong> Quando o ganhador aparecer, você tem a opção de apenas <strong className="text-white">Confirmar Ganhador</strong> ou de <strong className="text-white">Remover da Urna</strong>, o que garante que ele não ganhe novamente em sorteios sucessivos.
                </p>
              </div>
            </div>

            <button
              id="btn-close-help-modal"
              onClick={() => {
                setIsHelpOpen(false);
                if (settings.soundEnabled) playConfigSound();
              }}
              className="mt-6 w-full rounded-xl bg-neutral-900 hover:bg-neutral-850 hover:text-white py-2 px-4 text-xs font-semibold uppercase tracking-wider text-neutral-400 border border-neutral-800 transition-colors cursor-pointer"
            >
              Entendido!
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
