import { NavigatorScreenParams } from "@react-navigation/native";
import { Activity } from "../types";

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
    EditActivity: { activityId: string };
}

export type LoginStackParamList = {
    Login: undefined;
    SignUp: undefined;
}

export type RootStackParamList = {
    App: NavigatorScreenParams<AppStackParamList>;
    Login: NavigatorScreenParams<LoginStackParamList>;
}

