import { create } from 'zustand';
import { User } from '../types/auth.types';

interface AuthState {
  isLoggedIn: boolean;
  currentUser: User | null;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  setCurrentUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  currentUser: null,
  setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  setCurrentUser: (user) => set({ currentUser: user }),
  logout: () => set({ isLoggedIn: false, currentUser: null }),
}));
