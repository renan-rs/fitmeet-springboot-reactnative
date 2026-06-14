import { PressableProps, StyleSheet, Pressable } from 'react-native'
import React from 'react'
import { Icon } from 'phosphor-react-native'
import { colors } from '../../assets/theme'

interface CustomButtonProps extends PressableProps{
    icon?: Icon
}

export default function FloatingButton({icon: Icon, style, ...rest}: CustomButtonProps) {
  return (
    <Pressable
        style={({pressed}) => [
            styles.buttonContainer, 
            {...style}, 
            pressed && styles.buttonPressed
        ]}
        {...rest}
    >
        {Icon && <Icon size={24} color={colors.white}/>}
    </Pressable>
  )
}

const styles = StyleSheet.create({
    buttonContainer: {
        width: 60,
        height: 60,
        position: 'absolute',
        right: 20,
        bottom: 20,
        justifyContent:'center',
        alignItems: 'center',
        backgroundColor: colors.brand,
        borderRadius: 30,
        boxShadow: '0px 0px 8px 2px rgba(0, 0, 0, 0.3)',
    },
    buttonPressed: {
        backgroundColor: colors.brandLight,
    }
})