import { createContext, useCallback, useEffect, useReducer } from "react";
import { AppState, initialAppState } from "./state";
import { ActionType, reducer } from "./reducer";
import { LoginRequestBody } from "../types/LoginRequestBody";
import api, { getHeaders } from "../api/api";
import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'com.bootcamp.token';
const USER_KEY = 'com.bootcamp.user';

export const AppContext = createContext<AppState>(initialAppState);

interface AppStateProviderProps{
    children: React.ReactNode;
}

export default function AppStateProvider({children}: AppStateProviderProps){

    const [state, dispatch] = useReducer(reducer, initialAppState);

    async function setAuthState(token: string | null, user: any | null){
        const a = await Keychain.setGenericPassword(TOKEN_KEY, token || '', {service: TOKEN_KEY});
        const b = await Keychain.setGenericPassword(USER_KEY, JSON.stringify(user) || '', {service: USER_KEY});
        console.log('Token salvo:', a);
        console.log('User salvo:', b);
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
                dispatch({type: ActionType.LOGIN, payload: { token: tokenCredentials.password, user: JSON.stringify(userCredentials.password)}})
            } else {
                dispatch({type: ActionType.LOGOUT})
            }
        }

        loadAuthState();
    }, []);

    const increment = useCallback(() => {
        dispatch({type: ActionType.INCREMENT});
    }, []);


    const login = useCallback(async (email: string, password: string) => {
        try{
            const payload: LoginRequestBody = {
                email,
                password
            }

            const response = await api.post('/auth/sign-in', payload, {headers: getHeaders()})
            const { data } = response;
            console.log('Login bem-sucedido:', data);
            await setAuthState(data.token, data)
            dispatch({type: ActionType.LOGIN, payload: {user: data, token: data.token}})
        } catch (error) {
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        await clearAuthState();
        dispatch({type: ActionType.LOGOUT})
    }, []);

    return (
        <AppContext.Provider value={{
            count: {
                ...state.count,
                increment,
            },
            auth: {
                ...state.auth,
                login,
                logout
            }
        }}>
            {children}
        </AppContext.Provider>
    );
}