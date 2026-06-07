import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useState } from 'react'
import { BodyText, LabelText, SmallText, Subtitle, Title } from '../components/Ui/Typography';
import CustomHeader from '../components/Layout/Header';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import ParticipantBubble from '../components/Ui/ParticipantBubble';

const { width, height } = Dimensions.get('window');

export default function Home() {

    const [selected, setSelected] = useState<Set<string>>(new Set())

    function toggleActivityType(id: string) {
        setSelected((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    return (
        <>
            <CustomHeader />
            <ScrollView style={styles.body}>
                <Title>Suas recomendações</Title>
                <Subtitle>Suas recomendações</Subtitle>
                <LabelText>E-mail</LabelText>
                <BodyText>Lorem Ipsum amet.</BodyText>
                <SmallText>27/05/2026</SmallText>
                <View style={{paddingHorizontal:12, paddingVertical:50, gap:20}}>
                    <ActivityLargeCard 
                        isPrivate
                        imageSource={require('../assets/images/activity_placeholder.jpg')}
                        title='Título da atividade'
                    />
                    <View style={{flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between'}}>
                        <ActivityTypeBubble 
                            key={'1'}
                            imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                            title='Treino'
                            selected={selected.has('1')}
                            onPress={() => toggleActivityType('1')}
                        />
                        <ActivityTypeBubble 
                            key={'2'}
                            imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                            title='Treino'
                            selected={selected.has('2')}
                            onPress={() => toggleActivityType('2')}
                        />
                        <ActivityTypeBubble 
                            key={'3'}
                            imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                            title='Treino'
                            selected={selected.has('3')}
                            onPress={() => toggleActivityType('3')}
                        />
                        <ActivityTypeBubble 
                            key={'4'}
                            imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                            title='Treino'
                            selected={selected.has('4')}
                            onPress={() => toggleActivityType('4')}
                        />
                        <ActivityTypeBubble 
                            key={'5'}
                            imageSource={require('../assets/images/activitytype_placeholder.jpg')}
                            title='Treino'
                            selected={selected.has('5')}
                            onPress={() => toggleActivityType('5')}
                        />
                    </View>
                    <View style={{flexDirection:'column', gap:4}}>
                        <ParticipantBubble
                            name="João Silva"
                            imageSource={require('../assets/images/profile_temp.jpg')}
                        />
                        <ParticipantBubble
                            name="João Silva"
                            isCreator
                            imageSource={require('../assets/images/profile_temp.jpg')}
                        />
                        <ParticipantBubble
                            name="João Silva"
                            imageSource={require('../assets/images/profile_temp.jpg')}
                        />
                        <ParticipantBubble
                            name="João Silva"
                            imageSource={require('../assets/images/profile_temp.jpg')}
                        />
                        <ParticipantBubble
                            name="João Silva"
                            imageSource={require('../assets/images/profile_temp.jpg')}
                        />
                    </View>
                </View>
            </ScrollView>
        </>
    )
}

const styles = StyleSheet.create({
    body: {
      flex: 1,
      padding: 16,
      gap:10,
      //borderWidth:1,
      //borderColor:'red'
    },
});

