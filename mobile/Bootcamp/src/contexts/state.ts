type XpLevelState = {
    xp: number;
    level: number;
    increment: () => void;
}

type AuthState = {
    token: string | null;
    user: any | null;
    login: (email: string, password: string) => void;
    logout: () => void;
    isAuthenticated: boolean | null;
}

export type AppState = {
    count: XpLevelState;
    auth: AuthState;
}

export const initialAppState: AppState = {
    count: {
        xp: 0,
        level: 0,
        increment: () => {},
    },
    auth: {
        token: null,
        user: null,
        login: (email: string, password: string) => {},
        logout: () => {},
        isAuthenticated: null
    }
}