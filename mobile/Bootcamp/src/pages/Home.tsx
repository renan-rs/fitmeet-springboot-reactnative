import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { BodyText, LabelText, SmallText, Subtitle, Title } from '../components/Ui/Typography';
import CustomHeader from '../components/Layout/Header';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import ParticipantBubble from '../components/Ui/ParticipantBubble';
import { HomeStackParamList } from '../routes/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import useAppContext from '../hooks/useAppContext';
import Toast from 'react-native-toast-message';
import Container from '../components/Layout/Container';
import FloatingButton from '../components/Ui/FloatingButton';
import { PlusIcon } from 'phosphor-react-native';

const { width, height } = Dimensions.get('window');

type HomeNavigationProp = CompositeNavigationProp<
    StackNavigationProp<HomeStackParamList, 'Home'>,
    StackNavigationProp<HomeStackParamList>
>

export default function Home() {

    const [selected, setSelected] = useState<Set<string>>(new Set());

    //const navigation = useNavigation<HomeNavigationProp>();

    const {auth: {logout, user}} = useAppContext();
    
    useEffect(() => {
        console.log("usuário logado:", user);
        Toast.show({
            type: 'success',
            text1: 'Login realizado com sucesso!',
            text2: `Bem-vindo de volta, ${user?.name}! 🏋️`
        });
    }, []);

    function toggle(id: string) {
        setSelected((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    return (
        <>
            <CustomHeader />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.sectionTitle}>
                    <Subtitle>Suas recomendações</Subtitle>
                    <LabelText 
                        style={styles.verMais}
                    >
                            ver mais
                    </LabelText>
                </View>
                <View style={styles.content}>
                    <ActivityLargeCard 
                        isPrivate
                        imageSource={require('../assets/images/activity_placeholder.jpg')}
                        title='Título da atividade'
                    />
                </View>
                <Subtitle>Categorias</Subtitle>
                <View style={[styles.content, {alignItems:'flex-start'}]}>
                    <ActivityTypeBubble 
                        key={'1'}
                        imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                        title='Treino'
                        selected={selected.has('1')}
                        onPress={() => toggle('1')}
                    />
                </View>
            </ScrollView>
            <FloatingButton icon={PlusIcon}/>
        </>
    )
}

const styles = StyleSheet.create({
    scrollContainer: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop:50,
      gap:25,
      //borderWidth:1,
      //borderColor:'red'
    },
    content: {
        paddingHorizontal:16
    },
    sectionTitle:{
        flexDirection:'row',
        justifyContent:'space-between'
    },
    verMais: {
        fontFamily:'BebasNeue', 
        textTransform:'capitalize', 
        fontSize:15,
        alignSelf:'flex-end',
    }
});

