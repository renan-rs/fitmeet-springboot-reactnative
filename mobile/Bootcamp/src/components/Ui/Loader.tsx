import { ActivityIndicator, StyleSheet } from 'react-native'
import React from 'react'
import { colors } from '../../assets/theme'

export default function Loader() {
  return (
    <ActivityIndicator color={colors.brand} size="large" style={styles.loader} />
  )
}

const styles = StyleSheet.create({
    loader: {
        marginTop: 40,
    }
})