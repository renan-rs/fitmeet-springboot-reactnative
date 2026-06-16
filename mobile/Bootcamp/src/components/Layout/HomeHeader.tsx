import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StarIcon } from 'phosphor-react-native';
import { colors } from '../../assets/theme';
import { UserProfile } from '../../types';
import { resolveImageUrl } from '../../utils/resolveImageUrl';

const avatarPlaceholder = require('../../assets/images/profile_temp.jpg');

interface HomeHeaderProps {
  profile: UserProfile | null;
  onPressProfile?: () => void;
}

export default function HomeHeader({ profile, onPressProfile }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();

  const resolvedAvatar = resolveImageUrl(profile?.avatar);
  const avatarSource = resolvedAvatar ? { uri: resolvedAvatar } : avatarPlaceholder;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.greetings}>
          <Text style={styles.greetingSmall}>Olá, Seja Bem Vindo</Text>
          <Text style={styles.greetingName} numberOfLines={1}>
            {profile?.name ?? '...'} !
          </Text>
        </View>

        <Pressable style={styles.rightGroup} onPress={onPressProfile}>
          <View style={styles.levelBadge}>
            <StarIcon size={14} color='gold' weight="fill" />
            <Text style={styles.levelText}>{profile?.level ?? '-'}</Text>
          </View>
          <Image source={avatarSource} style={styles.avatar} />
        </Pressable>
      </View>
      <View style={[styles.bgDetailLarge, styles.circle01]} />
      <View style={[styles.bgDetailLarge, styles.circle02]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.brand,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  content: {
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    zIndex:3
  },
  bgDetailLarge: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.1)',
    width: 215,
    height: 215,
    borderRadius: 215/2,
    zIndex:2
  },
  circle01:{
    bottom:0,
    left: -47,
  },
  circle02:{
    top: -114,
    left: -69,
  },
  greetings: {
    flex: 1,
    flexDirection: 'column',
    gap: 2,
    marginRight: 12,
  },
  greetingSmall: {
    color: colors.white,
    fontFamily: 'DMSans-Regular',
    fontSize: 15,
  },
  greetingName: {
    color: colors.white,
    fontFamily: 'DMSans-Regular',
    fontSize: 30,
    lineHeight: 36,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.white,
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    height: 33,
  },
  levelText: {
    color: colors.white,
    fontFamily: 'BebasNeue',
    fontSize: 14,
    lineHeight: 17,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
});
