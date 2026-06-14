import { ButtonProps, Pressable, PressableProps, StyleSheet, Text } from 'react-native'
import React from 'react'
import { colors, typography } from '../../assets/theme'
import { Icon } from 'phosphor-react-native'
import { BodyText } from './Typography'

interface CustomButtonProps extends PressableProps{
    title?: string
    icon?: Icon
}

export function ButtonDefault({title, icon: Icon, style, ...rest}: CustomButtonProps) {
  return (
    <Pressable
        style={({pressed}) => [
            styles.buttonContainer, 
            {...style}, 
            pressed && styles.buttonPressedDefault
        ]}
        {...rest}
    >
        {Icon && <Icon size={18} color={colors.white}/>}
        <BodyText style={[typography.buttonText, {color: colors.white}]}>
            {title}
        </BodyText>
    </Pressable>
  )
}

export function ButtonTransparent({title, icon: Icon, style, ...rest}: CustomButtonProps) {
  return (
    <Pressable
        style={({pressed}) => [
            styles.buttonContainer, 
            styles.buttonTransparent,
            {...style}, 
            pressed && styles.buttonTransparentPressed
        ]}
        {...rest}
    >
        {Icon && <Icon size={18} color={colors.white}/>}
        <BodyText style={[typography.buttonText, {color: colors.textDisplay}]}>
            {title}
        </BodyText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
    buttonContainer: {
        flexDirection:'row',
        height:44,
        justifyContent:'center',
        alignItems: 'center',
        backgroundColor: colors.brand,
        paddingHorizontal: 12,
        gap: 6,
        borderRadius:4,
    },
    buttonTransparent:{
        backgroundColor:'transparent'
    },
    buttonPressedDefault: {
        backgroundColor: colors.brandLight
    },
    buttonTransparentPressed: {
        opacity: 0.7
    }
})