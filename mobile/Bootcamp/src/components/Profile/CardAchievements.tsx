import { View, Image, StyleSheet, useWindowDimensions } from 'react-native'
import React from 'react'
import { SmallText } from '../Ui/Typography'
import { colors } from '../../assets/theme'
import { ScrollView } from 'react-native-gesture-handler'
import { Achievement } from '../../types'

interface CardAchievementsProps {
    achievements: Achievement[];
}

const OUTER_PADDING = 14;
const CARD_INNER_PADDING = 24;

const conquistaImage = require('../../assets/images/image_conquista.png');

export default function CardAchievements({achievements}: CardAchievementsProps) {
    const { width: screenWidth } = useWindowDimensions();
    const cardWidth = screenWidth - OUTER_PADDING * 2;
    const itemWidth = (cardWidth - CARD_INNER_PADDING * 2) / 2;

    return (
      <View style={[styles.infoCard, styles.achievementsCard, { width: cardWidth }]}>
        {achievements.length === 0 ? (
          <View style={styles.achievementEmpty}>
            <Image source={conquistaImage} style={styles.conquistaImageEmpty} resizeMode="contain" />
            <SmallText style={styles.emptyHint}>Nenhuma conquista ainda.</SmallText>
          </View>
        ) : (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled
          >
          {achievements.map((ach, achIdx) => (
            <View key={ach.id ?? String(achIdx)} style={[styles.achievementItem, { width: itemWidth }]}>
              <View style={styles.achievementCircleOuter}>
                <Image source={conquistaImage} style={styles.conquistaImage} resizeMode="contain" />
              </View>
              <SmallText style={styles.achievementName}>{ach.name}</SmallText>
              <SmallText style={styles.achievementCriterion}>{ach.criterion}</SmallText>
            </View>
          ))}
          </ScrollView>
        )}
      </View>
    );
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
    achievementsCard: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    achievementEmpty: {
        alignItems: 'center',
        gap: 12,
    },
    conquistaImageEmpty: {
        width: 60,
        height: 60,
        opacity: 0.4,
    },
    emptyHint: {
        color: colors.textHint,
    },
    achievementItem: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    achievementCircleOuter: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#d9d9d9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    conquistaImage: {
        width: 74,
        height: 74,
    },
    achievementName: {
        fontSize: 12,
        fontFamily: 'DMSans-SemiBold',
        color: colors.textDisplay,
        textAlign: 'center',
    },
    achievementCriterion: {
        fontSize: 12,
        color: colors.textBody,
        textAlign: 'center',
    },
})