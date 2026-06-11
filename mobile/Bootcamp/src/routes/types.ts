import { NavigatorScreenParams } from "@react-navigation/native";

export type AppStackParamList = {
    HomeStack: NavigatorScreenParams<HomeStackParamList>;
}

export type HomeStackParamList = {
    Home: undefined;
    Produtos: undefined;
    DetalhesProduto: {productId: number};
    Modal: undefined;
    DatePicker: undefined;
    Galeria: undefined;
    Mapa: undefined;
}

export type LoginStackParamList = {
    Login: undefined;
    //SignUp: undefined;
}

export type RootStackParamList = {
    App: NavigatorScreenParams<AppStackParamList>;
    Login: NavigatorScreenParams<LoginStackParamList>;
}

