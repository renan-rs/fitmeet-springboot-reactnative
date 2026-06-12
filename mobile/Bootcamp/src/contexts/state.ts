import { UserProfile } from '../types';

type AuthState = {
    token: string | null;
    user: UserProfile | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    register: (name: string, cpf: string, email: string, password: string) => Promise<void>;
    refreshUser: () => Promise<void>;
    isAuthenticated: boolean | null;
}

export type AppState = {
    auth: AuthState;
}

export const initialAppState: AppState = {
    auth: {
        token: null,
        user: null,
        login: async (email: string, password: string) => {},
        logout: () => {},
        register: async () => {},
        refreshUser: async () => {},
        isAuthenticated: null
    }
}