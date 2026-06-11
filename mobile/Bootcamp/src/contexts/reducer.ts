import { AppState } from "./state";


export enum ActionType {
    INCREMENT = 'INCREMENT',
    DECREMENT = 'DECREMENT',
    LOGIN = 'LOGIN',
    LOGOUT = 'LOGOUT'
}

type Action = {
    type: ActionType;
    payload?: any;
}

export const reducer = (state: AppState, action: Action): AppState => {
    switch(action.type){
        case ActionType.INCREMENT:
            return {
                ...state,
                count: {
                    ...state.count,
                    xp: state.count.xp + 1
                }
            };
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
        default:
            return state;
    }
}