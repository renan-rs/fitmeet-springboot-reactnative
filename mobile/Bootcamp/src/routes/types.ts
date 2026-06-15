import { NavigatorScreenParams } from "@react-navigation/native";
import { Activity, PaginatedActivities } from "../types";

export type AppStackParamList = {
    HomeStack: NavigatorScreenParams<HomeStackParamList>;
}

export type HomeStackParamList = {
    Home: undefined;
    Profile: undefined;
    EditProfile: undefined;
    CategoryActivities: { typeId: string };
    ActivityDetail: { activity: Activity };
    CreateActivity: undefined;
    EditActivity: { activity: Activity; onSave?: (updated: Activity) => void };
    ActivityList: {
        title: string;
        fetcher?: (params: { page: number; pageSize: number }) => Promise<PaginatedActivities>;
        items?: Activity[];
    };
}

export type LoginStackParamList = {
    Login: undefined;
    SignUp: undefined;
}

export type RootStackParamList = {
    App: NavigatorScreenParams<AppStackParamList>;
    Login: NavigatorScreenParams<LoginStackParamList>;
}

