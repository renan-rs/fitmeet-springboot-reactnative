import { Platform, StyleSheet } from "react-native";

// 1. Base Colors
export const colors = {
  brand: '#00BC7D',
  brandLight: '#38D19E',
  white: '#FFFFFF',
  textDisplay: '#171717',
  textBody: '#404040',
  textHint: '#A1A1A1',
  border: '#D4D4D4',
  danger: '#E7000B',
  surface: 'rgba(105, 105, 105, 0.15)',
  inputBorder: '#E5E5E5'
}

// 2. Typography
export const typography = StyleSheet.create({
  title: {
    fontFamily: 'BebasNeue',
    fontWeight: 400,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: 0,
    color: colors.textDisplay,
    textTransform: 'uppercase'
  },
  subtitle: {
    fontFamily: 'BebasNeue',
    fontWeight: 400,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: 0,
    color: colors.textDisplay
  },
  bodyText: {
    fontFamily: 'DMSans-Regular',
    fontWeight: 400,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    color: colors.textBody
  },
  labelText: {
    fontFamily: 'DMSans-SemiBold',
    fontWeight: 600,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: colors.textBody
  },
  labelTextBig: {
    fontFamily: 'BebasNeue',
    fontSize: 20,
    color: colors.textDisplay,
    lineHeight: 24,
  },
  smallText: {
    fontFamily: 'DMSans-Regular',
    fontWeight: 400,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: colors.textBody
  },
  buttonText:{
    fontFamily: 'DMSans-Bold',
    fontWeight: 700,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    color: colors.white
  }
});