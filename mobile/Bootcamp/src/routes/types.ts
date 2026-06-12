import { NavigatorScreenParams } from "@react-navigation/native";

export type AppStackParamList = {
    HomeStack: NavigatorScreenParams<HomeStackParamList>;
}

export type HomeStackParamList = {
    Home: undefined;
    Profile: undefined;
    EditProfile: undefined;
}

export type LoginStackParamList = {
    Login: undefined;
    SignUp: undefined;
}

export type RootStackParamList = {
    App: NavigatorScreenParams<AppStackParamList>;
    Login: NavigatorScreenParams<LoginStackParamList>;
}

