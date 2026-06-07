import { StyleSheet, Pressable, PressableProps, ImageSourcePropType, Image, View, ViewProps } from 'react-native'
import React, { useState } from 'react'
import { LabelText, SmallText } from '../Ui/Typography'
import { colors } from '../../assets/theme'

interface ParticipantBubbleProps extends ViewProps{
    name: string
    isCreator?: boolean
    imageSource: ImageSourcePropType
}

export default function ParticipantBubble({name, isCreator, imageSource, ...rest}: ParticipantBubbleProps) {
    return (
        <View 
            style={styles.participantContainer}
            {...rest}
        >
            <Image 
                source={imageSource}
                style={styles.imageCircle}
                resizeMode='cover'
                alt={`Participant: ${name}`}/>
            <View style={styles.participantDescription}>
                <LabelText>{name}</LabelText>
                {isCreator && <SmallText>Organizador</SmallText>}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    participantContainer:{
        flexDirection:'row', 
        alignSelf:'flex-start',
        alignItems:'center',
        gap:8,
    },
    imageCircle:{
        width: 44, 
        height: 44,
        borderRadius: 44/2,
    },
    participantDescription:{
        flexDirection:'column',
        gap:2
    }
})