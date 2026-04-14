// src/types/auth.types.ts
export interface User {
  userId:           string;
  email:            string;
  username:         string;
  avatarUrl:        string | null;
  totalXp:          number;
  currentLevel:     number;
  coins:            number;
  streakDays:       number;
  preferredLanguage: string;
}

export interface AuthState {
  user:         User | null;
  accessToken:  string | null;
  refreshToken: string | null;
  isLoading:    boolean;
  isAuthenticated: boolean;
  error:        string | null;
}

export interface LoginPayload {
  email:    string;
  password: string;
}

export interface RegisterPayload {
  email:    string;
  username: string;
  password: string;
}