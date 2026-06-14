import { Text, TextProps } from 'react-native'
import React from 'react'
import { typography } from '../../assets/theme'

interface CustomTextProps extends TextProps{
    text?: string
    children?: React.ReactNode
}

export function Title({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.title, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}

export function Subtitle({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.subtitle, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}

export function BodyText({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.bodyText, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}

export function LabelText({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.labelText, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}

export function LabelTextBig({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.labelTextBig, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}

export function SmallText({ text, children, style, ...rest}: CustomTextProps){
  return (
    <Text 
        style={[typography.smallText, style]}
        {...rest}>
        {text || children}
    </Text>
  )
}