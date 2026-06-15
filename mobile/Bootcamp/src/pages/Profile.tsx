import React, { useCallback, useState } from 'react';
import {
  View, StyleSheet, Image, Pressable, SectionList,
  FlatList, useWindowDimensions
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { HomeStackParamList } from '../routes/types';
import { NotePencilIcon, SignOutIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { Activity } from '../types';
import { getCreatorActivities, getParticipantActivities } from '../services/activityService';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import useAppContext from '../hooks/useAppContext';
import { colors } from '../assets/theme';
import { Subtitle, BodyText } from '../components/Ui/Typography';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import Container from '../components/Layout/Container';
import CommonHeader from '../components/Layout/CommonHeader';
import CardXpLevel from '../components/Profile/CardXpLevel';
import CardAchievements from '../components/Profile/CardAchievements';
import SectionListHeader from '../components/Ui/SectionListHeader';
import Loader from '../components/Ui/Loader';

const profilePlaceholder = require('../assets/images/profile_temp.jpg');
const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');

const CAROUSEL_OUTER_PADDING = 14;

type ProfileSection = { 
  title: string; 
  data: Activity[] 
};

export default function Profile() {
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList, 'Profile'>>();
  const { width: screenWidth } = useWindowDimensions();
  const { auth } = useAppContext();

  const profile = auth.user;
  const [myActivities, setMyActivities] = useState<Activity[]>([]);
  const [history, setHistory] = useState<Activity[]>([]);
  const [hasMoreMine, setHasMoreMine] = useState(false);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [loading, setLoading] = useState(true);

  const avatarUri = resolveImageUrl(profile?.avatar);

  const sections: ProfileSection[] = loading
    ? []
    : [
      { title: 'Suas atividades', data: myActivities },
      { title: 'Histórico de Atividades', data: history },
    ];

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    try {
      const [myActs, histActs] = await Promise.all([
        getCreatorActivities({ page: 1, pageSize: 2 }),
        getParticipantActivities({ page: 1, pageSize: 2 }),
      ]);
      setMyActivities(myActs.activities);
      setHistory(histActs.activities);
      setHasMoreMine(myActs.next !== 0);
      setHasMoreHistory(histActs.next !== 0);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar perfil' });
    } finally {
      setLoading(false);
    }
  }
  const carouselData = [{ key: 'level' }, { key: 'achievements' }];

  function renderCarouselItem({ item }: { item: { key: string } }) {
    return (
      <View style={{ width: screenWidth, paddingHorizontal: CAROUSEL_OUTER_PADDING }}>
        {item.key === 'level' 
          ? <CardXpLevel 
              level={profile?.level ?? 0}
              xp={profile?.xp ?? 0}
            /> 
          : <CardAchievements 
              achievements={profile?.achievements ?? []} 
            />
        }
      </View>
    );
  }

  return (
    <Container>
      {/* Header verde fixo */}
      <View style={styles.headerContainer}>
        <View style={styles.greenHeader}>
          <CommonHeader 
            title='Perfil'
            onBack={navigation.goBack}
            customHeight={90}
            rightContent={
              <>
                <Pressable onPress={() => navigation.navigate('EditProfile')} hitSlop={8}>
                  <NotePencilIcon size={24} color='#000' />
                </Pressable>
                <Pressable onPress={() => auth.logout()} hitSlop={8}>
                  <SignOutIcon size={24} color='#000' />
                </Pressable>
              </>
            }
          />
          <Image
            source={avatarUri ? { uri: avatarUri } : profilePlaceholder}
            style={styles.avatar}
          />
          <Subtitle style={styles.profileName}>{profile?.name ?? '...'}</Subtitle>
        </View>

        {/* Cards XP/level and achievements carousel - pagingEnabled */}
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
          loading ? <Loader /> : null
        }
        renderSectionHeader={({ section }) => (
          <SectionListHeader
            title={section.title}
            onPress={
              section.title === 'Suas atividades' && hasMoreMine
                ? () => navigation.navigate('ActivityList', {
                    title: 'Suas atividades',
                    fetcher: (p) => getCreatorActivities(p),
                  })
                : section.title === 'Histórico de Atividades' && hasMoreHistory
                ? () => navigation.navigate('ActivityList', {
                    title: 'Histórico de Atividades',
                    fetcher: (p) => getParticipantActivities(p),
                  })
                : undefined
            }
          />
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
    </Container>
  );
}

const styles = StyleSheet.create({
  // ── Header ───────────────────────────────────────────────────────────────
  headerContainer:{
    justifyContent:'center'
  },
  greenHeader: {
    backgroundColor: colors.brand,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
    paddingBottom: 14,
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
    marginBottom: 12,
  },
  profileName: {
    color: colors.textDisplay,
    textAlign:'center'
  },

  // ── Lista ─────────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  carousel: {
    marginTop: 10,
    marginBottom: 4,
  },
  loader: {
    marginTop: 40,
  },
  itemSeparator: {
    height: 24,
  },
  emptyText: {
    color: colors.textHint,
    textAlign: 'center',
    marginTop: 8,
  }
});
