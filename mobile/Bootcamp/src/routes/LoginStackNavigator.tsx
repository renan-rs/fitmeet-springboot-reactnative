import { View, Text } from 'react-native'
import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import { LoginStackParamList } from './types'
import Login from '../pages/Login';
import SignUp from '../pages/SignUp';

const Stack = createStackNavigator<LoginStackParamList>();

export default function LoginStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="SignUp" component={SignUp} />
    </Stack.Navigator>
  )
}