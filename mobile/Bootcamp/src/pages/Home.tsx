import React, { useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { PlusIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';

import { Activity, ActivityType, UserPreference } from '../types';
import { getActivities, getTypes } from '../services/activityService';
import { getPreferences } from '../services/userService';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';

import HomeHeader from '../components/Layout/HomeHeader';
import useAppContext from '../hooks/useAppContext';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import FloatingButton from '../components/Ui/FloatingButton';
import { BodyText, Subtitle } from '../components/Ui/Typography';
import Container from '../components/Layout/Container';
import SectionListHeader from '../components/Ui/SectionListHeader';
import ActivityTypeList from '../components/Ui/ActivityTypeList';
import Loader from '../components/Ui/Loader';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import PreferencesModalFull from '../components/Layout/PreferencesModalFull';

const activityTypePlaceholder = require('../assets/images/activitytype_placeholder.jpg');
const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');

type HomeNav = StackNavigationProp<HomeStackParamList, 'Home'>;

export default function Home() {
  const navigation = useNavigation<HomeNav>();
  const { auth } = useAppContext();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [loading, setLoading] = useState(true);
  const [prefsModalVisible, setPrefsModalVisible] = useState(false);
  const [currentPreferences, setCurrentPreferences] = useState<UserPreference[]>([]);

  // pra rerender quando volta após abrir e editar uma atividade
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    try {
      const [activitiesData, typesData, prefs] = await Promise.all([
        getActivities({ page: 1, pageSize: 2 }),
        getTypes(),
        getPreferences(),
      ]);
      setActivities(activitiesData.activities);
      setTypes(typesData);
      setCurrentPreferences(prefs);
      if (prefs.length === 0) setPrefsModalVisible(true);
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Erro ao carregar dados',
        text2: 'Verifique sua conexão e tente novamente.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container>
      <HomeHeader profile={auth.user} onPressProfile={() => navigation.navigate('Profile')} />

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <SectionListHeader
            title='Suas Recomendações'
            onPress={() => navigation.navigate('ActivityList', {
              title: 'Suas Recomendações',
              fetcher: (p) => getActivities(p),
            })}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ActivityLargeCard
              isPrivate={item.private}
              imageSource={ resolveImageUrl(item.image) ? { uri: resolveImageUrl(item.image) } : activityPlaceholder }
              title={item.title}
              scheduledDate={item.scheduledDate}
              participantCount={item.participantCount}
              onPress={() => navigation.navigate('ActivityDetail', { activity: item })}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        ListEmptyComponent={
          loading
            ? <Loader />
            : <BodyText style={styles.emptyText}>Nenhuma atividade encontrada.</BodyText>
        }
        ListFooterComponent={
          // <ActivityTypeList title='Categorias' />
          <View style={styles.categoriesSection}>
            <Subtitle>Categorias</Subtitle>
            <FlatList
              data={types}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typesListContent}
              renderItem={({ item }) => (
                <ActivityTypeBubble
                  imageSource={resolveImageUrl(item.image) ? { uri: resolveImageUrl(item.image) } : activityTypePlaceholder }
                  title={item.name}
                  onPress={() => navigation.navigate('CategoryActivities', { typeId: item.id })}
                />
              )}
              ItemSeparatorComponent={() => <View style={styles.typesSeparator} />}
            />
          </View>
        }
      />

      <FloatingButton icon={PlusIcon} onPress={() => navigation.navigate('CreateActivity')} />

      <PreferencesModalFull
        visible={prefsModalVisible}
        currentPreferences={currentPreferences}
        isHome
        onClose={() => setPrefsModalVisible(false)}
        onSaved={loadData}
      />
    </Container>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop:20,
    paddingHorizontal: 16,
    paddingBottom: 90,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  itemSeparator: {
    height: 24,
  },
  loader: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
  },
  categoriesSection: {
    marginTop: 32,
    gap: 16,
  },
  typesListContent: {
    paddingVertical: 8,
  },
  typesSeparator: {
    width: 16,
  },
});
