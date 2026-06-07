import { StyleSheet, Pressable, PressableProps, ImageSourcePropType, Image, View } from 'react-native'
import React, { useState } from 'react'
import { LabelText } from '../Ui/Typography'
import { colors } from '../../assets/theme'

interface ActivityTypeBubbleProps extends PressableProps{
    large?: boolean
    title: string
    selected?: boolean
    onPress?: () => void
    imageSource: ImageSourcePropType
}

export default function ActivityTypeBubble({large, title, selected, imageSource, onPress, ...rest}: ActivityTypeBubbleProps) {
    const bubbleSize = large ? 112 : 61
    return (
        <Pressable 
            onPress={onPress}
            style={styles.bubbleContainer}
            {...rest}
        >
            <Image 
                source={imageSource}
                style={[
                    selected && styles.bubblePressed,
                    {
                        width: bubbleSize, 
                        height: bubbleSize,
                        borderRadius: bubbleSize/2,
                    }
                ]}
                resizeMode='cover'
                alt={title}/>
            <LabelText style={{color:colors.textDisplay}}>{title}</LabelText>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    bubbleContainer:{
        flexDirection:'column', 
        justifyContent:'center',
        alignItems:'center',
        gap:9,
    },
    bubblePressed: {
        borderWidth: 2,
        borderColor: colors.brand, 
    }
})