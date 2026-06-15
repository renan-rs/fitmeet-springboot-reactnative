import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { RootStackParamList } from "./types";
import AppNavigator from "./AppNavigator";
import LoginStackNavigator from "./LoginStackNavigator";
import { useEffect, useState } from "react";
import useAppContext from "../hooks/useAppContext";
import { ActivityIndicator, View } from "react-native";
import { colors } from "../assets/theme";



const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator(){

    const [isLoading, setIsLoading] = useState(true);

    const {auth: {isAuthenticated}} = useAppContext();

    useEffect(() => {
        if(isAuthenticated !== null){
            setIsLoading(false);
        }
    }, [isAuthenticated])

    return (
        isLoading ? (
            <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <ActivityIndicator size="large" color={colors.brand}/>
            </View>
        ) : (
            <NavigationContainer>
                <Stack.Navigator screenOptions={{headerShown: false}}>
                    {
                        isAuthenticated ? (
                            <Stack.Screen name="App" component={AppNavigator} />
                        ) : (
                            <Stack.Screen name="Login" component={LoginStackNavigator} />
                        )
                    }
                </Stack.Navigator>
            </NavigationContainer>
        )
    )
}