import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import { HomeStackParamList } from './types'
import Home from '../pages/Home';
import Produtos from '../pages/Produtos';
import DetalhesProduto from '../pages/DetalhesProduto';
import Modal from '../pages/Modal';
import DatePicker from '../pages/DatePicker';
import Galeria from '../pages/Galeria';
import Mapa from '../pages/Mapa';


const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator initialRouteName='Home' screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Produtos" component={Produtos} />
        <Stack.Screen name="DetalhesProduto" component={DetalhesProduto} />
        <Stack.Screen name="Modal" component={Modal} />
        <Stack.Screen name="DatePicker" component={DatePicker} />
        <Stack.Screen name="Galeria" component={Galeria} />
        <Stack.Screen name="Mapa" component={Mapa} />
    </Stack.Navigator>
  )
}