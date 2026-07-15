import { create } from 'zustand';

interface AppState {
  balance: number;
  setBalance: (balance: number) => void;
}

export const useStore = create<AppState>((set) => ({
  balance: 0,
  setBalance: (balance) => set({ balance }),
}));
