export interface Participant {
  id: string;
  name: string;
  weight?: number; // Optional weight for raffle probabilities
}

export interface Prize {
  id: string;
  name: string;
  quantity: number;
  icon?: string; // Icon identifier
}

export interface DrawHistoryEntry {
  id: string;
  winner: string;
  prize?: string;
  timestamp: string;
}

export interface DrawSettings {
  allowRepeatedWinners: boolean;
  soundEnabled: boolean;
  confettiEnabled: boolean;
  animationSeconds: number;
}
