import { View, Pressable, StyleSheet } from 'react-native'
import React from 'react'
import { LabelText, Subtitle } from './Typography'
import { colors } from '../../assets/theme';

interface SectionListHeaderProps{
    title: string;
    onPress?: () => void;
}
export default function SectionListHeader({title, onPress}: SectionListHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
        <Subtitle>{title}</Subtitle>
        {onPress && (
            <Pressable onPress={onPress}>
                <LabelText style={styles.verMais}>Ver mais</LabelText>
            </Pressable>
        )}
    </View>
  )
}

const styles = StyleSheet.create({
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 24,
        marginBottom: 16,
    },
    verMais: {
        fontFamily: 'BebasNeue',
        fontSize: 15,
        color: colors.textDisplay,
    },
});