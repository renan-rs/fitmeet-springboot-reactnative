import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Image, Pressable, SectionList, ScrollView, 
  FlatList, useWindowDimensions, ActivityIndicator,
} from 'react-native';
//import { ScrollView as GHScrollView } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { HomeStackParamList } from '../routes/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaretLeftIcon, MedalIcon, NotePencilIcon, SignOutIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { Activity } from '../types';
import { getCreatorActivities, getParticipantActivities } from '../services/activityService';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import useAppContext from '../hooks/useAppContext';
import { colors } from '../assets/theme';
import { Title, Subtitle, LabelText, BodyText, SmallText } from '../components/Ui/Typography';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';

const profilePlaceholder = require('../assets/images/profile_temp.jpg');
const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');
const xpLevelImage = require('../assets/images/image_xp_level.png');
const conquistaImage = require('../assets/images/image_conquista.png');

const XP_PER_LEVEL = 1000;
const OUTER_PADDING = 14;
const CARD_INNER_PADDING = 24;
const HEADER_TITLE_ICONS_WIDTH = 64;

type ProfileSection = { title: string; data: Activity[] };

export default function Profile() {
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList, 'Profile'>>();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { auth } = useAppContext();

  const profile = auth.user;
  const [myActivities, setMyActivities] = useState<Activity[]>([]);
  const [history, setHistory] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const cardWidth = screenWidth - OUTER_PADDING * 2;
  const progressBarWidth = cardWidth - CARD_INNER_PADDING * 2;
  const xpInLevel = (profile?.xp ?? 0) % XP_PER_LEVEL;
  const progressFillWidth = progressBarWidth * (xpInLevel / XP_PER_LEVEL);
  const avatarUri = resolveImageUrl(profile?.avatar);

  const sections: ProfileSection[] = loading
    ? []
    : [
        { title: 'Suas atividades', data: myActivities },
        { title: 'Histórico de Atividades', data: history },
      ];

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [myActs, histActs] = await Promise.all([
        getCreatorActivities({ page: 1, pageSize: 50 }),
        getParticipantActivities({ page: 1, pageSize: 50 }),
      ]);
      setMyActivities(myActs.activities);
      setHistory(histActs.activities);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar perfil' });
    } finally {
      setLoading(false);
    }
  }

  // ── Cards do carousel ──────────────────────────────────────────────────────

  function renderLevelCard() {
    return (
      <View style={[styles.infoCard, { width: cardWidth }]}>
        <MedalIcon size={30} color={colors.textDisplay} />

        <View style={styles.levelRow2}>
          <View style={styles.levelTextGroup}>
            <SmallText style={styles.levelLabel}>Seu nível é</SmallText>
            <LabelText style={styles.levelNumber}>{profile?.level ?? '-'}</LabelText>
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
    );
  }

  function renderAchievementsCard() {
    const achievements = profile?.achievements ?? [];
    const itemWidth = cardWidth - CARD_INNER_PADDING * 2;
    console.log(achievements)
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

  const carouselData = [{ key: 'level' }, { key: 'achievements' }];

  function renderCarouselItem({ item }: { item: { key: string } }) {
    return (
      <View style={{ width: screenWidth, paddingHorizontal: OUTER_PADDING }}>
        {item.key === 'level' ? renderLevelCard() : renderAchievementsCard()}
      </View>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      {/* Header verde fixo */}
      <View style={styles.headerContainer}>
        <View style={[styles.greenHeader, { paddingTop: insets.top }]}>
          <View style={styles.topRow}>
            <View style={styles.sideLeft}>
              <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
                <CaretLeftIcon size={24} color='#000' />
              </Pressable>
            </View>

            <Title style={styles.headerTitle}>Perfil</Title>

            <View style={styles.sideRight}>
              <Pressable onPress={() => navigation.navigate('EditProfile')} hitSlop={8}>
                <NotePencilIcon size={24} color='#000' />
              </Pressable>
              <Pressable onPress={() => auth.logout()} hitSlop={8}>
                <SignOutIcon size={24} color='#000' />
              </Pressable>
            </View>
          </View>

          <Image
            source={avatarUri ? { uri: avatarUri } : profilePlaceholder}
            style={styles.avatar}
          />
          <Subtitle style={styles.profileName}>{profile?.name ?? '...'}</Subtitle>
        </View>

        <FlatList
            data={carouselData}
            keyExtractor={(item) => item.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            renderItem={renderCarouselItem}
            style={styles.carousel}
          />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          loading ? <ActivityIndicator color={colors.brand} style={styles.loader} /> : null
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Subtitle>{section.title}</Subtitle>
            <Pressable onPress={() => { /* TODO */ }}>
              <LabelText style={styles.verMais}>Ver mais</LabelText>
            </Pressable>
          </View>
        )}
        renderItem={({ item }) => {
          const uri = resolveImageUrl(item.image);
          return (
            <View key={item.id} style={{paddingHorizontal:16}}>
              <ActivityLargeCard
                isPrivate={item.private}
                imageSource={uri ? { uri } : activityPlaceholder}
                title={item.title}
                scheduledDate={item.scheduledDate}
                participantCount={item.participantCount}
                onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
              />
            </View>
          );
        }}
        renderSectionFooter={({ section }) => {
          if (section.data.length > 0) return null;
          return (
            <BodyText style={styles.emptyText}>
              {section.title === 'Suas atividades'
                ? 'Nenhuma atividade criada.'
                : 'Nenhuma atividade no histórico.'}
            </BodyText>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        ListFooterComponent={<View style={{ height: 48 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // ── Header ───────────────────────────────────────────────────────────────
  headerContainer:{
    gap:2
  },
  greenHeader: {
    backgroundColor: colors.brand,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
    paddingBottom: 28,
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    marginBottom: 16,
  },
  sideLeft: {
    width: HEADER_TITLE_ICONS_WIDTH,
    alignItems: 'flex-start',
  },
  sideRight: {
    width: HEADER_TITLE_ICONS_WIDTH,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
    marginBottom: 12,
  },
  profileName: {
    color: colors.textDisplay,
  },

  // ── Lista ─────────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 0,
  },
  carousel: {
    marginTop: 10,
    marginBottom: 4,
  },
  loader: {
    marginTop: 40,
  },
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
  itemSeparator: {
    height: 24,
  },
  emptyText: {
    color: colors.textHint,
    textAlign: 'center',
    marginTop: 8,
  },

  // ── Cards info ────────────────────────────────────────────────────────────
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 30,
    padding: CARD_INNER_PADDING,
    height: 225,
    justifyContent: 'space-between',
    overflow: 'hidden',
    gap:10
  },

  // Level card
  levelRow2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // borderWidth:1,
    // borderColor:'#000'
  },
  levelTextGroup: {
    gap: 10,
  },
  levelLabel: {
    //fontSize: 12,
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
    // borderWidth:1,
    // borderColor:'#000'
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

  // Achievements card
  achievementsCard: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  achievementEmpty: {
    alignItems: 'center',
    gap: 12,
  },
  conquistaImageEmpty: {
    width: 80,
    height: 80,
    opacity: 0.4,
  },
  emptyHint: {
    color: colors.textHint,
  },
  achievementItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  achievementCircleOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#d9d9d9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  conquistaImage: {
    width: 94,
    height: 94,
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
});
