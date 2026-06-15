import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import { HomeStackParamList } from './types'
import Home from '../pages/Home';
import Profile from '../pages/Profile';
import EditProfile from '../pages/EditProfile';
import CategoryActivities from '../pages/CategoryActivities';
import ActivityDetail from '../pages/ActivityDetail';
import CreateActivity from '../pages/CreateActivity';
import ActivityList from '../pages/ActivityList';

const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator initialRouteName='Home' screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="EditProfile" component={EditProfile} />
        <Stack.Screen name="CategoryActivities" component={CategoryActivities} />
        <Stack.Screen name="ActivityDetail" component={ActivityDetail} />
        <Stack.Screen name="CreateActivity" component={CreateActivity} />
        <Stack.Screen name="EditActivity" component={CreateActivity} />
        <Stack.Screen name="ActivityList" component={ActivityList} />
    </Stack.Navigator>
  )
}