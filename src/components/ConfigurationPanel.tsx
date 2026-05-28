import React, { useState } from 'react';
import { 
  Users, 
  Gift, 
  History, 
  Settings2, 
  Trash2, 
  Plus, 
  Minus, 
  Upload, 
  X, 
  Check, 
  Volume2, 
  VolumeX, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { Participant, Prize, DrawHistoryEntry, DrawSettings } from '../types';
import { PRESET_CATEGORIES } from '../utils/presets';
import { playConfigSound, playResetSound } from '../utils/audio';
import PrizeIcon from './PrizeIcon';

interface ConfigurationPanelProps {
  participants: Participant[];
  setParticipants: (p: Participant[]) => void;
  prizes: Prize[];
  setPrizes: (p: Prize[]) => void;
  history: DrawHistoryEntry[];
  clearHistory: () => void;
  settings: DrawSettings;
  setSettings: (s: DrawSettings) => void;
  isOpen: boolean;
  onClose: () => void;
  prizeDrawEnabled: boolean;
  setPrizeDrawEnabled: (b: boolean) => void;
}

const ICON_PRESETS = [
  'gift', 'trophy', 'award', 'gamepad', 'phone', 'music', 'ticket', 'laptop', 'coins', 'diamond', 'star', 'heart', 'tv', 'shopping'
];

export default function ConfigurationPanel({
  participants,
  setParticipants,
  prizes,
  setPrizes,
  history,
  clearHistory,
  settings,
  setSettings,
  isOpen,
  onClose,
  prizeDrawEnabled,
  setPrizeDrawEnabled
}: ConfigurationPanelProps) {
  const [activeTab, setActiveTab] = useState<'names' | 'prizes' | 'settings' | 'history'>('names');
  const [namesTextArea, setNamesTextArea] = useState('');
  
  // New Prize Form State
  const [newPrizeName, setNewPrizeName] = useState('');
  const [newPrizeQty, setNewPrizeQty] = useState(1);
  const [newPrizeIcon, setNewPrizeIcon] = useState('gift');

  if (!isOpen) return null;

  // Handle adding bulk names
  const handleAddNames = () => {
    if (!namesTextArea.trim()) return;

    // Split names by newline, commas or semicolons
    const rawNames = namesTextArea.split(/[\n,;]+/).map(n => n.trim()).filter(n => n.length > 0);
    
    const newParticipants: Participant[] = rawNames.map((name, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
      name
    }));

    setParticipants([...participants, ...newParticipants]);
    setNamesTextArea('');
    if (settings.soundEnabled) playConfigSound();
  };

  // Handle file import from TXT
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const rawNames = text.split(/[\n\r,;]+/).map(n => n.trim()).filter(n => n.length > 0);
      if (rawNames.length === 0) {
        alert('Nenhum nome válido encontrado no arquivo TXT.');
        return;
      }

      const shouldAdd = window.confirm(
        `Foram encontrados ${rawNames.length} nomes no arquivo.\n\n` +
        `• Clique em [OK] para ADICIONAR à lista existente.\n` +
        `• Clique em [Cancelar] para SUBSTITUIR completamente a lista existente.`
      );

      const newParticipants: Participant[] = rawNames.map((name, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
        name
      }));

      if (shouldAdd) {
        setParticipants([...participants, ...newParticipants]);
      } else {
        setParticipants(newParticipants);
      }

      if (settings.soundEnabled) playConfigSound();
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Remove single participant
  const handleRemoveParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
    if (settings.soundEnabled) playTickSoundCustom();
  };

  const playTickSoundCustom = () => {
    // Standard custom click feedback
    try { playConfigSound(); } catch(e){}
  };

  // Handle importing preset categories
  const handleImportPreset = (items: string[]) => {
    const newParticipants: Participant[] = items.map((name, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
      name
    }));
    setParticipants(newParticipants);
    if (settings.soundEnabled) playConfigSound();
  };

  // Handle adding a prize
  const handleAddPrize = () => {
    if (!newPrizeName.trim()) return;

    const newPrize: Prize = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: newPrizeName.trim(),
      quantity: newPrizeQty,
      icon: newPrizeIcon
    };

    setPrizes([...prizes, newPrize]);
    setNewPrizeName('');
    setNewPrizeQty(1);
    setNewPrizeIcon('gift');
    if (settings.soundEnabled) playConfigSound();
  };

  const handleUpdatePrizeQty = (id: string, delta: number) => {
    setPrizes(
      prizes.map(p => {
        if (p.id === id) {
          const newQty = Math.max(1, p.quantity + delta);
          return { ...p, quantity: newQty };
        }
        return p;
      })
    );
    if (settings.soundEnabled) playConfigSound();
  };

  const handleRemovePrize = (id: string) => {
    setPrizes(prizes.filter(p => p.id !== id));
    if (settings.soundEnabled) playResetSound();
  };

  const handleClearAllParticipants = () => {
    if (window.confirm('Deseja realmente limpar TODOS os participantes?')) {
      setParticipants([]);
      playResetSound();
    }
  };

  const handleClearAllPrizes = () => {
    if (window.confirm('Deseja realmente limpar TODOS os prêmios?')) {
      setPrizes([]);
      playResetSound();
    }
  };

  return (
    <div 
      id="config-backdrop" 
      className="fixed inset-0 z-40 flex justify-end bg-black/80 backdrop-blur-sm transition-all duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        id="config-drawer" 
        className="relative flex h-full w-full max-w-md flex-col border-l border-orange-500/20 bg-neutral-950 text-neutral-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orange-500/10 p-5">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-orange-500 animate-pulse" />
            <h2 className="text-xl font-bold font-sans tracking-tight text-white uppercase sm:text-lg">
              Configurações do Sorteio
            </h2>
          </div>
          <button 
            id="btn-close-config"
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-neutral-900 text-neutral-400 hover:text-orange-500 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-orange-500/10 bg-neutral-950/60 p-2 text-xs font-semibold">
          <button
            id="tab-names"
            onClick={() => { setActiveTab('names'); if (settings.soundEnabled) playConfigSound(); }}
            className={`flex flex-1 flex-col items-center gap-1.5 py-2.5 rounded-lg border transition-all ${
              activeTab === 'names'
                ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                : 'text-neutral-400 border-transparent hover:text-neutral-200 hover:bg-neutral-900/50'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Participantes ({participants.length})</span>
          </button>
          
          <button
            id="tab-prizes"
            onClick={() => { setActiveTab('prizes'); if (settings.soundEnabled) playConfigSound(); }}
            className={`flex flex-1 flex-col items-center gap-1.5 py-2.5 rounded-lg border transition-all ${
              activeTab === 'prizes'
                ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                : 'text-neutral-400 border-transparent hover:text-neutral-200 hover:bg-neutral-900/50'
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>Prêmios ({prizes.length})</span>
          </button>

          <button
            id="tab-settings"
            onClick={() => { setActiveTab('settings'); if (settings.soundEnabled) playConfigSound(); }}
            className={`flex flex-1 flex-col items-center gap-1.5 py-2.5 rounded-lg border transition-all ${
              activeTab === 'settings'
                ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                : 'text-neutral-400 border-transparent hover:text-neutral-200 hover:bg-neutral-900/50'
            }`}
          >
            <Settings2 className="h-4 w-4" />
            <span>Regras</span>
          </button>

          <button
            id="tab-history"
            onClick={() => { setActiveTab('history'); if (settings.soundEnabled) playConfigSound(); }}
            className={`flex flex-1 flex-col items-center gap-1.5 py-2.5 rounded-lg border transition-all ${
              activeTab === 'history'
                ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                : 'text-neutral-400 border-transparent hover:text-neutral-200 hover:bg-neutral-900/50'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Histórico ({history.length})</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* TAB 1: NAMES */}
          {activeTab === 'names' && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Adicionar Participantes (em massa)
                </label>
                <textarea
                  id="textarea-participants"
                  rows={4}
                  value={namesTextArea}
                  onChange={(e) => setNamesTextArea(e.target.value)}
                  placeholder="Cole sua lista aqui. Separe os nomes por quebra de linha (Enter), vírgulas ou pontos-e-vírgulas."
                  className="w-full rounded-lg bg-neutral-900 border border-neutral-800 p-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/40"
                />
                <button
                  id="btn-add-bulk-names"
                  onClick={handleAddNames}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-500 py-2.5 px-4 text-sm font-semibold text-white shadow-lg transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar à Lista
                </button>
              </div>

              {/* Import from TXT File */}
              <div className="border-t border-neutral-900 pt-4">
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Importar Arquivo TXT
                </label>
                <div className="relative flex flex-col items-center justify-center border border-dashed border-neutral-800 hover:border-orange-500/40 rounded-xl bg-neutral-950 p-5 text-center transition-all group">
                  <input
                    id="txt-file-input"
                    type="file"
                    accept=".txt"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="h-7 w-7 text-neutral-500 group-hover:text-orange-500 transition-colors mb-2" />
                  <span className="text-xs font-semibold text-neutral-300">
                    Clique ou Arraste o arquivo .txt
                  </span>
                  <span className="text-[10px] text-neutral-500 mt-1">
                    Nomes separados por Enter ou vírgula
                  </span>
                </div>
              </div>

              {/* Presets List */}
              <div className="border-t border-neutral-900 pt-4">
                <span className="block text-xs font-semibold text-orange-500/80 uppercase tracking-widest mb-2.5">
                  Preenchimento Rápido (Exemplos)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_CATEGORIES.map((preset) => (
                    <button
                      id={`preset-${preset.name.toLowerCase().replace(/\s/g, '-')}`}
                      key={preset.name}
                      onClick={() => handleImportPreset(preset.items)}
                      className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 hover:border-orange-500/30 hover:bg-orange-500/5 p-2.5 text-xs text-left text-neutral-300 hover:text-white transition-all cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Names List */}
              <div className="border-t border-neutral-900 pt-4 flex flex-col h-[280px]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-neutral-300">
                    Participantes na urna ({participants.length})
                  </span>
                  {participants.length > 0 && (
                    <button
                      id="btn-clear-participants"
                      onClick={handleClearAllParticipants}
                      className="text-xs text-neutral-500 hover:text-red-400 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="h-3 w-3" /> Limpar tudo
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto border border-neutral-900 rounded-lg bg-neutral-950/80 divide-y divide-neutral-900">
                  {participants.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-neutral-600 p-5 text-center">
                      <Users className="h-8 w-8 mb-2 stroke-[1.5]" />
                      <span className="text-xs">Lista vazia. Adicione nomes ou use um exemplo acima!</span>
                    </div>
                  ) : (
                    participants.map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between py-2 px-3 hover:bg-neutral-900/40 text-sm group">
                        <span className="text-neutral-300 truncate">
                          <span className="text-neutral-500 font-mono text-xs mr-2">{idx + 1}.</span>
                          {p.name}
                        </span>
                        <button
                          id={`btn-del-participant-${p.id}`}
                          onClick={() => handleRemoveParticipant(p.id)}
                          className="text-neutral-600 hover:text-red-400 p-1 rounded hover:bg-neutral-800 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRIZES */}
          {activeTab === 'prizes' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Toggle associated prize */}
              <div className="flex items-center justify-between rounded-xl bg-neutral-900/50 border border-neutral-800/80 p-4">
                <div className="space-y-0.5">
                  <span className="block text-sm font-semibold text-white">Sorteio com Prêmios</span>
                  <span className="block text-xs text-neutral-400">Associar cada sorteado a um prêmio da lista</span>
                </div>
                <button
                  id="toggle-prize-draw"
                  onClick={() => {
                    setPrizeDrawEnabled(!prizeDrawEnabled);
                    if (settings.soundEnabled) playConfigSound();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    prizeDrawEnabled ? 'bg-orange-500' : 'bg-neutral-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      prizeDrawEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {prizeDrawEnabled && (
                <>
                  {/* Add Prize Form */}
                  <div className="rounded-xl border border-orange-500/10 bg-neutral-900/30 p-4 space-y-4">
                    <span className="block text-sm font-semibold text-orange-400">Novo Prêmio</span>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1">Nome do Prêmio</label>
                        <input
                          id="input-prize-name"
                          type="text"
                          value={newPrizeName}
                          onChange={(e) => setNewPrizeName(e.target.value)}
                          placeholder="Ex: Celular, Caixa de Som"
                          className="w-full rounded-lg bg-neutral-900 border border-neutral-800 p-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/50"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Quantidade</label>
                          <div className="flex items-center rounded-lg bg-neutral-900 border border-neutral-800 p-1">
                            <button
                              id="btn-dec-qty"
                              onClick={() => setNewPrizeQty(Math.max(1, newPrizeQty - 1))}
                              className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="flex-1 text-center text-sm font-semibold font-mono text-white">
                              {newPrizeQty}
                            </span>
                            <button
                              id="btn-inc-qty"
                              onClick={() => setNewPrizeQty(newPrizeQty + 1)}
                              className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-neutral-400 mb-1">Ícone</label>
                          <div className="flex items-center justify-between rounded-lg bg-neutral-900 border border-neutral-800 p-2 h-[34px]">
                            <div className="flex items-center gap-2">
                              <PrizeIcon name={newPrizeIcon} className="text-orange-400" size={18} />
                              <span className="text-xs font-mono capitalize hidden xs:inline">{newPrizeIcon}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Icon selecting grid */}
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1.5">Escolher Ícone</label>
                        <div className="grid grid-cols-7 gap-1.5 p-2 bg-neutral-900 rounded-lg border border-neutral-800/50">
                          {ICON_PRESETS.map((ico) => (
                            <button
                              id={`add-icon-preset-${ico}`}
                              key={ico}
                              onClick={() => { setNewPrizeIcon(ico); if (settings.soundEnabled) playConfigSound(); }}
                              className={`flex justify-center items-center p-2 rounded-md hover:bg-orange-500/10 hover:text-orange-400 transition-all ${
                                newPrizeIcon === ico ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'text-neutral-500'
                              }`}
                            >
                              <PrizeIcon name={ico} className="text-inherit" size={16} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        id="btn-add-prize"
                        onClick={handleAddPrize}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-500 py-2 px-4 text-sm font-semibold text-white shadow transition-colors cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Salvar Prêmio
                      </button>

                    </div>
                  </div>

                  {/* Prizes List */}
                  <div className="flex flex-col h-[200px]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-neutral-300">
                        Prêmios Disponíveis ({prizes.reduce((acc, curr) => acc + curr.quantity, 0)} no total)
                      </span>
                      {prizes.length > 0 && (
                        <button
                          id="btn-clear-prizes"
                          onClick={handleClearAllPrizes}
                          className="text-xs text-neutral-500 hover:text-red-400 flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="h-3 w-3" /> Limpar tudo
                        </button>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto border border-neutral-900 rounded-lg bg-neutral-950/80 divide-y divide-neutral-900">
                      {prizes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-neutral-600 p-5 text-center">
                          <Gift className="h-8 w-8 mb-2 stroke-[1.5]" />
                          <span className="text-xs">Nenhum prêmio cadastrado ainda.</span>
                        </div>
                      ) : (
                        prizes.map((p) => (
                          <div key={p.id} className="flex items-center justify-between py-2.5 px-3 hover:bg-neutral-900/40 text-sm">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="rounded p-1 bg-orange-500/10 shrink-0">
                                <PrizeIcon name={p.icon} className="text-orange-400" size={15} />
                              </div>
                              <span className="text-neutral-200 font-medium truncate">{p.name}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              {/* Quantity adjustments */}
                              <div className="flex items-center bg-neutral-900 rounded border border-neutral-800 py-0.5 px-1 text-xs">
                                <button
                                  id={`btn-dec-prize-qty-${p.id}`}
                                  onClick={() => handleUpdatePrizeQty(p.id, -1)}
                                  className="p-1 text-neutral-400 hover:text-white"
                                >
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <span className="px-1.5 font-bold font-mono text-neutral-200">{p.quantity}</span>
                                <button
                                  id={`btn-inc-prize-qty-${p.id}`}
                                  onClick={() => handleUpdatePrizeQty(p.id, 1)}
                                  className="p-1 text-neutral-400 hover:text-white"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>

                              <button
                                id={`btn-del-prize-${p.id}`}
                                onClick={() => handleRemovePrize(p.id)}
                                className="text-neutral-500 hover:text-red-400 p-1 rounded hover:bg-neutral-800 transition-all"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: RULES & PREFERENCES */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fadeIn">
              <span className="block text-sm font-semibold text-white border-b border-neutral-900 pb-2">
                Parâmetros do Sorteador
              </span>

              {/* Sound FX */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="block text-sm font-medium text-neutral-200 flex items-center gap-2">
                    {settings.soundEnabled ? <Volume2 className="h-4 w-4 text-orange-400" /> : <VolumeX className="h-4 w-4 text-neutral-500" />}
                    Efeitos Sonoros
                  </span>
                  <span className="block text-xs text-neutral-500">Tocar efeitos de retro-arcade e cliques</span>
                </div>
                <button
                  id="toggle-sounds"
                  onClick={() => {
                    setSettings({ ...settings, soundEnabled: !settings.soundEnabled });
                    playConfigSound();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    settings.soundEnabled ? 'bg-orange-500' : 'bg-neutral-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Confetti Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="block text-sm font-medium text-neutral-200 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-orange-400" />
                    Chuva de Confetes
                  </span>
                  <span className="block text-xs text-neutral-500">Comemorar vencedores com confetes na tela</span>
                </div>
                <button
                  id="toggle-confetti"
                  onClick={() => {
                    setSettings({ ...settings, confettiEnabled: !settings.confettiEnabled });
                    if (settings.soundEnabled) playConfigSound();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    settings.confettiEnabled ? 'bg-orange-500' : 'bg-neutral-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.confettiEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Repeat Winners */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="block text-sm font-medium text-neutral-200">
                    Sorteados Repetidos
                  </span>
                  <span className="block text-xs text-neutral-500">Permitir que a mesma pessoa ganhe mais de uma vez</span>
                </div>
                <button
                  id="toggle-repeat"
                  onClick={() => {
                    setSettings({ ...settings, allowRepeatedWinners: !settings.allowRepeatedWinners });
                    if (settings.soundEnabled) playConfigSound();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    settings.allowRepeatedWinners ? 'bg-orange-500' : 'bg-neutral-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.allowRepeatedWinners ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Animation seconds */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-200">Tempo de Giro (Animação)</span>
                  <span className="text-orange-400 font-bold font-mono">{settings.animationSeconds}s</span>
                </div>
                <input
                  id="slider-animation-time"
                  type="range"
                  min="2"
                  max="10"
                  step="1"
                  value={settings.animationSeconds}
                  onChange={(e) => setSettings({ ...settings, animationSeconds: parseInt(e.target.value) })}
                  className="w-full accent-orange-500 bg-neutral-800 h-1 rounded-lg appearance-none cursor-pointer"
                />
                <span className="block text-xs text-neutral-500">
                  A roleta passará rodando pelo tempo configurado antes de decretar o vencedor.
                </span>
              </div>
            </div>
          )}

          {/* TAB 4: DRAW HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4 animate-fadeIn flex flex-col h-full">
              <div className="flex items-center justify-between">
                <span className="block text-sm font-semibold text-white">
                  Histórico de Ganhadores ({history.length})
                </span>
                {history.length > 0 && (
                  <button
                    id="btn-clear-history"
                    onClick={clearHistory}
                    className="text-xs text-neutral-500 hover:text-red-400 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Limpar histórico
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto border border-neutral-900 rounded-lg bg-neutral-950/80 divide-y divide-neutral-900">
                {history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-8 text-neutral-600 text-center h-[280px]">
                    <History className="h-8 w-8 mb-2 stroke-[1.5]" />
                    <span className="text-xs">Nenhum sorteio realizado ainda nesta sessão.</span>
                  </div>
                ) : (
                  [...history].reverse().map((entry) => (
                    <div key={entry.id} className="p-3 hover:bg-neutral-900/20 text-xs">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-orange-400 font-sans text-sm">{entry.winner}</span>
                        <span className="text-[10px] text-neutral-500 font-mono">{entry.timestamp}</span>
                      </div>
                      {entry.prize && (
                        <div className="flex items-center gap-1.5 text-neutral-300 bg-neutral-900/40 py-1 px-1.5 rounded sm:text-[11px] border border-neutral-800/20">
                          <PrizeIcon name="gift" className="text-orange-500" size={12} />
                          <span>Prêmio: <strong className="text-white">{entry.prize}</strong></span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="border-t border-orange-500/10 p-4 bg-neutral-950/90 text-center">
          <button
            id="btn-confirm-close"
            onClick={onClose}
            className="w-full rounded-xl bg-neutral-900 border border-orange-500/20 py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/40 transition-all cursor-pointer"
          >
            Confirmar e Voltar à Urna
          </button>
        </div>
      </div>
    </div>
  );
}
