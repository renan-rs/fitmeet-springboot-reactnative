import { AppState } from "./state";


export enum ActionType {
    LOGIN = 'LOGIN',
    LOGOUT = 'LOGOUT',
    SET_USER = 'SET_USER',
}

type Action = {
    type: ActionType;
    payload?: any;
}

export const reducer = (state: AppState, action: Action): AppState => {
    switch(action.type){
        case ActionType.LOGIN:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    user: action.payload.user,
                    token: action.payload.token,
                    isAuthenticated: true,
                }
            };
        case ActionType.LOGOUT:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    user: null,
                    token: null,
                    isAuthenticated: false,
                }
            };
        case ActionType.SET_USER:
            return {
                ...state,
                auth: {
                    ...state.auth,
                    user: action.payload.user,
                }
            };
        default:
            return state;
    }
}