import { View, Image, StyleSheet, useWindowDimensions } from 'react-native'
import React from 'react'
import { MedalIcon } from 'phosphor-react-native'
import { BodyText, LabelText, SmallText } from '../Ui/Typography'
import { colors } from '../../assets/theme'

interface CardXpLevelProps {
    level: number;
    xp: number;
}

const XP_PER_LEVEL = 1000;
const OUTER_PADDING = 14;
const CARD_INNER_PADDING = 24;

const xpLevelImage = require('../../assets/images/image_xp_level.png');

export default function CardXpLevel({xp, level}: CardXpLevelProps) {
    const { width: screenWidth } = useWindowDimensions();
    const cardWidth = screenWidth - OUTER_PADDING * 2;
    const progressBarWidth = cardWidth - CARD_INNER_PADDING * 2;
    const xpInLevel = (xp) % XP_PER_LEVEL;
    const progressFillWidth = progressBarWidth * (xpInLevel / XP_PER_LEVEL);

  return (
    <View style={[styles.infoCard, { width: cardWidth }]}>
        <MedalIcon size={30} color={colors.textDisplay} />

        <View style={styles.levelRow2}>
          <View style={styles.levelTextGroup}>
            <SmallText style={styles.levelLabel}>Seu nível é</SmallText>
            <LabelText style={styles.levelNumber}>{level}</LabelText>
          </View>
          <Image source={xpLevelImage} style={styles.xpLevelImage} resizeMode="contain" />
        </View>

        <View>
          <View style={styles.xpRow}>
            <SmallText style={styles.xpHint}>Pontos para o próximo nível</SmallText>
            <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
              <BodyText style={styles.xpValue}>{xpInLevel}/{XP_PER_LEVEL}</BodyText>
              <SmallText style={styles.ptsLabel}>pts</SmallText>
            </View>
          </View>
          <View style={styles.progressBase}>
            <View style={[styles.progressFill, { width: progressFillWidth }]} />
          </View>
        </View>
      </View>
  )
}

const styles = StyleSheet.create({
    infoCard: {
        backgroundColor: colors.surface,
        borderRadius: 30,
        padding: CARD_INNER_PADDING,
        height: 200,
        justifyContent: 'space-between',
        overflow: 'hidden',
    },
    levelRow2: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    levelTextGroup: {
        gap: 10,
    },
    levelLabel: {
        fontFamily: 'DMSans-SemiBold',
        color: colors.textDisplay,
    },
    levelNumber: {
        fontSize: 25,
        fontFamily: 'DMSans-Bold',
        color: colors.textDisplay,
        lineHeight: 30,
    },
    xpLevelImage: {
        width: 120,
        height: 72,
    },
    xpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 6,
    },
    xpHint: {
        fontFamily:'DMSans-Medium',
        fontSize: 10,
        color: '#303841',
        flex: 1,
    },
    xpValue: {
        //fontSize: 12,
        fontFamily: 'DMSans-SemiBold',
        lineHeight:26,
        color: '#040415',
    },
    ptsLabel: {
        lineHeight:26,
        color: '#040415',
    },
    progressBase: {
        height: 4,
        backgroundColor: colors.border,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: 4,
        backgroundColor: colors.brand,
        borderRadius: 4,
    },
})