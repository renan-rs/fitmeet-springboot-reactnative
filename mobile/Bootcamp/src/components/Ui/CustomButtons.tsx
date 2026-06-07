import { ButtonProps, Pressable, PressableProps, StyleSheet, Text } from 'react-native'
import React from 'react'
import { colors, typography } from '../../assets/theme'
import { Icon } from 'phosphor-react-native'

interface CustomButtonProps extends PressableProps{
    title?: string
    icon?: Icon
}

export function ButtonDefault({title, icon: Icon, ...rest}: CustomButtonProps) {
  return (
    <Pressable
        style={styles.buttonContainer}
        {...rest}
    >
        {Icon && <Icon size={18} />}
        <Text style={typography.buttonText}>
            {title}
        </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
    buttonContainer: {
        backgroundColor: colors.brand,
        paddingHorizontal: 12,
        gap: 6,
        borderRadius:4,
    }
})