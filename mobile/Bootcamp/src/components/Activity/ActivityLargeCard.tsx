import { View, StyleSheet, Image, ImageSourcePropType, Pressable, PressableProps } from 'react-native';
import React, { useState } from 'react';
import { LabelText, SmallText } from '../Ui/Typography';
import { CalendarDotsIcon, LockSimpleIcon, UsersThreeIcon } from 'phosphor-react-native';
import { colors } from '../../assets/theme';
import Loader from '../Ui/Loader';

function formatDate(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

interface ActivityCardProps extends PressableProps {
  isPrivate?: boolean;
  imageSource: ImageSourcePropType;
  title: string;
  scheduledDate?: string;
  participantCount?: number;
}

export default function ActivityLargeCard({
  isPrivate,
  imageSource,
  title,
  scheduledDate,
  participantCount,
  ...rest
}: ActivityCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  return (
    <Pressable style={styles.cardContainer} {...rest}>
      <View style={styles.cardImageContainer}>
        {isPrivate && (
          <View style={styles.circlePrivateIcon}>
            <LockSimpleIcon size={16} color="white" />
          </View>
        )}
        <Image
          source={imageSource}
          style={styles.image}
          resizeMode="cover"
          alt={title}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
        />
        {
          isLoading && (
            <Loader />
          )
        }
      </View>
      <View style={styles.cardDescription}>
        <LabelText style={styles.title}>{title}</LabelText>
        <View style={styles.cardDescriptionDateCount}>
          <View style={styles.cardInfoGroup}>
            <CalendarDotsIcon size={20} color={colors.brand} />
            <SmallText>
              {scheduledDate ? formatDate(scheduledDate) : '—'}
            </SmallText>
          </View>
          <SmallText>|</SmallText>
          <View style={styles.cardInfoGroup}>
            <UsersThreeIcon size={20} color={colors.brand} />
            <SmallText>{participantCount ?? 0}</SmallText>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  cardImageContainer: {
    height: 160,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  cardDescription: {
    flexDirection: 'column',
    gap: 8,
  },
  title: {
    color: '#191919',
  },
  cardDescriptionDateCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardInfoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  circlePrivateIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    zIndex: 10,
    top: 6,
    left: 6,
  },
});
