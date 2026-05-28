import { useState, useEffect, useRef } from "react"
import {
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  HelpCircle,
  Award,
  Tv,
  ChevronRight,
  ChevronLeft,
  X,
  History,
  Trash2,
  AlertTriangle,
} from "lucide-react"
import { Participant, Prize, DrawSettings } from "../types"
import { playTickSound, playWinSound, playResetSound } from "../utils/audio"
import PrizeIcon from "./PrizeIcon"

interface DrawingBoardProps {
  participants: Participant[]
  prizes: Prize[]
  onDrawSuccess: (
    winnerName: string,
    prizeName?: string,
    excludeWinnerFromList?: boolean
  ) => void
  onClearParticipants?: () => void
  settings: DrawSettings
  prizeDrawEnabled: boolean
  historyCount: number
  openConfig: () => void
}

export default function DrawingBoard({
  participants,
  prizes,
  onDrawSuccess,
  onClearParticipants,
  settings,
  prizeDrawEnabled,
  historyCount,
  openConfig,
}: DrawingBoardProps) {
  // Active Prize Selection (if prize drawing is enabled)
  const [activePrizeIndex, setActivePrizeIndex] = useState(0)

  // Drawing states
  const [isRolling, setIsRolling] = useState(false)
  const [rollingElements, setRollingElements] = useState<string[]>([])
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null)
  const [showWinnerSpotlight, setShowWinnerSpotlight] = useState(false)
  const [currentWinnerName, setCurrentWinnerName] = useState("")
  const [currentWinnerPrize, setCurrentWinnerPrize] = useState<
    string | undefined
  >(undefined)

  // Layout measurements
  const cardWidth = 180 // px
  const containerRef = useRef<HTMLDivElement | null>(null)

  // Safe accessor for current active prize
  const activePrize =
    prizeDrawEnabled && prizes.length > 0 ? prizes[activePrizeIndex] : null

  // Handle active prize navigation
  const nextPrize = () => {
    if (prizes.length <= 1) return
    setActivePrizeIndex(prev => (prev + 1) % prizes.length)
  }

  const prevPrize = () => {
    if (prizes.length <= 1) return
    setActivePrizeIndex(prev => (prev - 1 + prizes.length) % prizes.length)
  }

  // Sound decelerator helper
  const scheduleDeceleratingTicks = (durationMs: number) => {
    let elapsed = 0
    let step = 35 // Initial tick rate fast (35ms)

    // Play first tick
    if (settings.soundEnabled) playTickSound()

    const tick = () => {
      if (elapsed >= durationMs - 150) return // Stop slightly before landing

      if (settings.soundEnabled) playTickSound()

      // Calculate next step based on cubic deceleration progress
      const progress = elapsed / durationMs
      // Step goes from 35ms up to 550ms
      step = 35 + Math.pow(progress, 2.5) * 450
      elapsed += step

      setTimeout(tick, step)
    }

    setTimeout(tick, step)
  }

  const startDraw = () => {
    if (participants.length === 0) {
      alert(
        "Nenhum participante cadastrado! Por favor, adicione nomes nas Configurações."
      )
      return
    }
    if (isRolling) return

    setIsRolling(true)
    setWinnerIndex(null)
    setShowWinnerSpotlight(false)

    // 1. Determine local winner
    const winningParticipant =
      participants[Math.floor(Math.random() * participants.length)]

    // 2. Determine prize (if enabled)
    const winningPrizeName = activePrize ? activePrize.name : undefined

    // 3. Generate lists of names to loop through
    const minSlots = 65 // High slot count for cinematic scrolling
    const targetIdx = minSlots - 10 // Land 10 items before the end for visual padding

    // Build repeating randomized names, inserting the actual winner exactly at targetIndex
    const slots: string[] = []
    for (let i = 0; i < minSlots; i++) {
      if (i === targetIdx) {
        slots.push(winningParticipant.name)
      } else {
        // Grab a random name from existing list
        const randPart =
          participants[Math.floor(Math.random() * participants.length)]
        slots.push(randPart ? randPart.name : "Sorteando...")
      }
    }

    setRollingElements(slots)

    // 4. Decelerate tickers
    const scrollDurationMs = settings.animationSeconds * 1000
    scheduleDeceleratingTicks(scrollDurationMs)

    // 5. Trigger transition state
    setTimeout(() => {
      setWinnerIndex(targetIdx)
    }, 50)

    // 6. Conclude drawing
    setTimeout(() => {
      setCurrentWinnerName(winningParticipant.name)
      setCurrentWinnerPrize(winningPrizeName)
      setShowWinnerSpotlight(true)
      setIsRolling(false)

      if (settings.soundEnabled) playWinSound()
    }, scrollDurationMs + 200)
  }

  const handleClaimWinner = (excludeWinner: boolean) => {
    onDrawSuccess(currentWinnerName, currentWinnerPrize, excludeWinner)
    setShowWinnerSpotlight(false)

    // Reset roulette translation back
    setWinnerIndex(null)
    setRollingElements([])
  }

  // Render rolling elements center
  const getOffsetStyle = () => {
    if (winnerIndex === null) {
      // Resting center state scroll
      return {
        transform: `translateX(0px)`,
        transition: "none",
      }
    }

    // Centering calculation:
    // Left edge of full runner holds cards. Each card is `cardWidth` px wide.
    // Move left by (winnerIndex * cardWidth).
    // Shift right by 50% of the visible container width minus half card width to center it.
    const scrollOffset = winnerIndex * cardWidth
    return {
      transform: `translateX(calc(-${scrollOffset}px + 50% - ${cardWidth / 2}px))`,
      transition: `transform ${settings.animationSeconds}s cubic-bezier(0.1, 0.8, 0.15, 1)`,
    }
  }

  // Handle Keydown shortcut for drawing with Space bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const activeElement = document.activeElement
        const isInput =
          activeElement &&
          (activeElement.tagName === "INPUT" ||
            activeElement.tagName === "TEXTAREA" ||
            activeElement.getAttribute("contenteditable") === "true")
        if (
          !isInput &&
          !showWinnerSpotlight &&
          !isRolling &&
          participants.length > 0
        ) {
          e.preventDefault()
          startDraw()
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [participants, isRolling, showWinnerSpotlight, activePrize, settings])

  return (
    <div
      id="drawing-board-main"
      className="flex flex-col items-center justify-center p-4 max-w-4xl w-full mx-auto space-y-8 select-none"
    >
      {/* 1. ASSOCIATED ACTIVE PRIZE BOX */}
      {prizeDrawEnabled && prizes.length > 0 && (
        <div
          id="prize-selector-card"
          className="w-full max-w-sm rounded-[24px] border border-white/10 bg-neutral-900 p-5 shadow-2xl relative overflow-hidden animate-slideUp"
        >
          {/* Neon side grid reflection */}
          <div className="absolute top-0 right-0 h-12 w-12 bg-orange-500/10 rounded-full blur-xl" />

          <span className="block text-[10px] uppercase tracking-[0.2em] font-black text-orange-500 font-mono mb-2.5 text-center">
            Prêmio da vez
          </span>

          <div className="flex items-center justify-between">
            <button
              id="btn-prev-prize"
              onClick={prevPrize}
              disabled={isRolling || prizes.length <= 1}
              className="p-1.5 px-2.5 rounded-xl bg-black/40 hover:bg-neutral-800 disabled:opacity-20 text-neutral-400 hover:text-orange-500 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center px-4 min-w-0 flex-1">
              <div className="rounded-full bg-orange-500/10 p-3 mb-2 border border-orange-500/20 shadow-lg shadow-orange-500/5">
                <PrizeIcon
                  name={activePrize?.icon}
                  className="text-orange-500"
                  size={24}
                />
              </div>
              <span className="text-lg font-bold text-white truncate max-w-full font-display">
                {activePrize?.name}
              </span>
              <span className="text-xs text-neutral-400 mt-1 font-mono">
                Disponível:{" "}
                <span className="text-orange-500 font-bold">
                  {activePrize?.quantity} un
                </span>
              </span>
            </div>

            <button
              id="btn-next-prize"
              onClick={nextPrize}
              disabled={isRolling || prizes.length <= 1}
              className="p-1.5 px-2.5 rounded-xl bg-black/40 hover:bg-neutral-800 disabled:opacity-20 text-neutral-400 hover:text-orange-500 transition-all cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. THE ROULETTE STAGE */}
      <div
        id="roulette-container"
        className="w-full aspect-[2/1] sm:aspect-[2.2/1] md:aspect-[2.4/1] bg-black border-2 border-white/10 rounded-[40px] flex flex-col items-center justify-center relative overflow-hidden shadow-2xl shadow-orange-500/5"
      >
        {/* Background Decorative Grid */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Glowing Orange Neon Background Loops */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

        {/* Center Golden Pin Arrows */}
        <div
          id="roulette-center-glow"
          className="absolute left-1/2 -translate-x-1/2 w-[2px] h-full bg-orange-500/30 z-15 shadow-[0_0_8px_rgba(255,99,33,0.5)]"
        />

        {/* Scanning Line effect */}
        <div className="absolute w-full h-1 bg-orange-500 top-1/2 -translate-y-1/2 opacity-15 blur-md z-15" />

        {/* Roller track */}
        <div
          ref={containerRef}
          className="w-full relative h-[120px] overflow-hidden flex items-center z-12"
        >
          <div
            id="roulette-track"
            className="flex gap-0 absolute left-0"
            style={{
              width:
                rollingElements.length > 0
                  ? `${rollingElements.length * cardWidth}px`
                  : "100%",
              ...getOffsetStyle(),
            }}
          >
            {rollingElements.length === 0 ? (
              // Idle Prompt
              <div className="w-full flex flex-col items-center justify-center text-center text-neutral-500 space-y-2 animate-pulse">
                <Award className="h-12 w-12 text-orange-500/40" />
                <span className="text-base font-bold font-display tracking-tight text-white uppercase">
                  {participants.length === 0
                    ? "Aguardando participantes..."
                    : "Pronto para o Giro!"}
                </span>
                <span className="text-xs text-neutral-400 font-mono">
                  {participants.length} participantes ativos na urna
                </span>
              </div>
            ) : (
              // Ticker Name Badges
              rollingElements.map((name, index) => {
                const isSelectedWinner =
                  winnerIndex !== null && index === winnerIndex
                return (
                  <div
                    key={index}
                    className="shrink-0 flex items-center justify-center px-2 py-4 h-24 transition-all duration-300"
                    style={{ width: `${cardWidth}px` }}
                  >
                    <div
                      className={`w-full h-full rounded-[20px] flex flex-col items-center justify-center border p-2 shadow-lg transition-all ${
                        isSelectedWinner && !isRolling
                          ? "border-orange-500 bg-orange-500/15 text-white ring-2 ring-orange-500/40 scale-105"
                          : "border-white/5 bg-white/5 text-neutral-300 opacity-30 grayscale"
                      }`}
                    >
                      <span className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">
                        #{index + 1}
                      </span>
                      <span
                        className={`text-base font-black uppercase tracking-tight truncate max-w-[150px] mt-0.5 text-center transition-all duration-300 ${
                          isRolling
                            ? "blur-md opacity-[0.02] filter select-none tracking-[0.25em]"
                            : isSelectedWinner
                              ? "text-orange-500 font-display font-black scale-110"
                              : "font-mono opacity-20"
                        }`}
                      >
                        {name}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* 3. DRAW TRIGGER CTA */}
      <div
        id="trigger-action-block"
        className="flex flex-col items-center space-y-4 w-full"
      >
        <button
          id="btn-spin-wheel"
          onClick={startDraw}
          disabled={isRolling || participants.length === 0}
          className="px-16 py-5 bg-orange-500 text-black text-xl font-black uppercase tracking-[0.25em] rounded-full hover:scale-105 active:scale-95 shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isRolling ? "Sorteando..." : "Sortear Agora"}
        </button>

        <p className="text-white/40 text-[11px] tracking-widest uppercase font-mono">
          Pressione [ESPAÇO] para iniciar
        </p>

        {/* Diagnostics / Mini counters bar */}
        <div className="flex items-center gap-6 text-xs text-neutral-400 font-mono pt-2">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
            {participants.length} Participantes
            {onClearParticipants && participants.length > 0 && (
              <button
                id="btn-quick-clear-participants"
                onClick={onClearParticipants}
                className="ml-2 px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 hover:text-red-400 text-[10px] text-neutral-400 flex items-center gap-1 transition-all cursor-pointer"
                title="Limpar todos os participantes ativos da urna"
              >
                <Trash2 className="h-3 w-3 shrink-0" /> Limpar Urna
              </button>
            )}
          </span>
          {prizeDrawEnabled && prizes.length > 0 && (
            <span className="flex items-center gap-1.5 border-l border-white/10 pl-6">
              <span className="inline-block h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
              {prizes.reduce((sum, curr) => sum + curr.quantity, 0)} Prêmios
              Restantes
            </span>
          )}
          {historyCount > 0 && (
            <span className="flex items-center gap-1.5 border-l border-white/10 pl-6">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {historyCount} Sorteados
            </span>
          )}
        </div>
      </div>

      {/* Elegant Floating Meta Info */}
      <div className="text-center sm:text-right w-full pt-4 opacity-55 font-mono">
        <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-1">
          Sessão Sorteio Ativa
        </p>
        <p className="text-xs text-neutral-400">
          STATUS: READY • LOCAL_TICK_OK
        </p>
      </div>

      {/* 4. EXQUISITE WINNER SPOTLIGHT MODAL */}
      {showWinnerSpotlight && (
        <div
          id="winner-spotlight-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fadeIn"
        >
          {/* Cosmic particles overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute h-96 w-96 rounded-full bg-orange-600/10 blur-3xl top-1/4 left-1/4 animate-pulse" />
            <div className="absolute h-96 w-96 rounded-full bg-orange-500/10 blur-3xl bottom-1/4 right-1/4 animate-pulse" />
          </div>

          <div
            id="winner-spotlight-card"
            className="relative w-full max-w-lg rounded-3xl border-2 border-orange-500 bg-neutral-950 p-8 sm:p-10 text-center shadow-[0_0_50px_rgba(249,115,22,0.4)] animate-scaleUp z-10 overflow-hidden"
          >
            {/* Corner visual border assets */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-orange-400 m-3 rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-orange-400 m-3 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-orange-400 m-3 rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-orange-400 m-3 rounded-br-lg" />

            {/* Glowing crown layout */}
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-orange-500/10 p-5 border-2 border-orange-500/40 shadow-inner relative">
                <Award className="h-10 w-10 text-orange-400 animate-bounce" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-orange-500"></span>
                </span>
              </div>
            </div>

            <span className="block text-xs font-bold text-orange-500 uppercase tracking-widest leading-none mb-1.5 font-mono">
              ★ Temos um Ganhador! ★
            </span>

            <h1 className="text-4xl sm:text-5xl font-black font-sans tracking-tight text-white uppercase break-words px-2 my-4">
              {currentWinnerName}
            </h1>

            {currentWinnerPrize ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 max-w-sm mx-auto my-6 flex items-center justify-center gap-3">
                <PrizeIcon
                  name="gift"
                  className="text-orange-400 animate-pulse"
                  size={24}
                />
                <div className="text-left">
                  <span className="block text-[10px] text-neutral-500 uppercase font-bold tracking-wider font-mono">
                    Prêmio Conquistado
                  </span>
                  <span className="text-base font-bold text-white leading-tight">
                    {currentWinnerPrize}
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-6" />
            )}

            {/* Confirmation actions choice */}
            <div className="flex flex-col gap-3 max-w-sm mx-auto mt-8">
              <button
                id="btn-confirm-winner-exclude"
                onClick={() => handleClaimWinner(true)}
                className="w-full rounded-xl bg-orange-600 hover:bg-orange-500 py-3.5 px-6 font-bold text-white shadow-lg shadow-orange-600/20 transition-all cursor-pointer transform active:scale-95 flex items-center justify-center gap-2"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                Confirmar Ganhador
              </button>

              <button
                id="btn-confirm-winner-keep"
                onClick={() => handleClaimWinner(false)}
                className="w-full rounded-xl bg-neutral-900 border border-neutral-800 hover:border-orange-500/40 py-2.5 px-6 text-xs font-medium text-neutral-400 hover:text-orange-450 transition-all cursor-pointer"
              >
                Confirmar e Manter na Urna (Permitir ganhar novamente)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
