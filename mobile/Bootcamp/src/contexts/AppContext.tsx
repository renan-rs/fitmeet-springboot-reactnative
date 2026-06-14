import { createContext, useCallback, useEffect, useReducer } from "react";
import { AppState, initialAppState } from "./state";
import { ActionType, reducer } from "./reducer";
import { signIn, signUp } from "../services/authService";
import { getProfile } from "../services/userService";
import { UserProfile } from "../types";
import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'com.bootcamp.token';
const USER_KEY = 'com.bootcamp.user';

export const AppContext = createContext<AppState>(initialAppState);

interface AppStateProviderProps{
    children: React.ReactNode;
}

export default function AppStateProvider({children}: AppStateProviderProps){

    const [state, dispatch] = useReducer(reducer, initialAppState);

    async function setAuthState(token: string, user: UserProfile){
        await Keychain.setGenericPassword(TOKEN_KEY, token, {service: TOKEN_KEY});
        await Keychain.setGenericPassword(USER_KEY, JSON.stringify(user), {service: USER_KEY});
    }

    async function clearAuthState(){
        await Keychain.resetGenericPassword({service: TOKEN_KEY})
        await Keychain.resetGenericPassword({service: USER_KEY})
    }

    useEffect(() => {
        const loadAuthState = async () => {
            const tokenCredentials = await Keychain.getGenericPassword({service: TOKEN_KEY})
            const userCredentials = await Keychain.getGenericPassword({service: USER_KEY})

            if(tokenCredentials && userCredentials){
                try {
                    const user = JSON.parse(userCredentials.password);
                    dispatch({type: ActionType.LOGIN, payload: { token: tokenCredentials.password, user }});
                    getProfile().then(freshUser => {
                        Keychain.setGenericPassword(USER_KEY, JSON.stringify(freshUser), { service: USER_KEY });
                        dispatch({ type: ActionType.SET_USER, payload: { user: freshUser } });
                    }).catch(() => {});
                } catch {
                    dispatch({type: ActionType.LOGOUT});
                }
            } else {
                dispatch({type: ActionType.LOGOUT})
            }
        }

        loadAuthState();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        try {
            const { token } = await signIn(email, password);
            // Salva token antes de chamar getProfile para o interceptor do axios funcionar
            await Keychain.setGenericPassword(TOKEN_KEY, token, { service: TOKEN_KEY });
            const user = await getProfile();
            await setAuthState(token, user);
            dispatch({type: ActionType.LOGIN, payload: { user, token }});
        } catch (error) {
            throw error;
        }
    }, []);

    const refreshUser = useCallback(async () => {
        try {
            const user = await getProfile();
            await Keychain.setGenericPassword(USER_KEY, JSON.stringify(user), { service: USER_KEY });
            dispatch({ type: ActionType.SET_USER, payload: { user } });
        } catch (error) {
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        await clearAuthState();
        dispatch({type: ActionType.LOGOUT})
    }, []);

    const register = useCallback(async (name: string, cpf: string, email: string, password: string) => {
        try {
            await signUp(name, cpf, email, password);
        } catch (error) {
            throw error;
        }
    }, []);

    return (
        <AppContext.Provider value={{
            auth: {
                ...state.auth,
                login,
                logout,
                register,
                refreshUser,
            }
        }}>
            {children}
        </AppContext.Provider>
    );
}