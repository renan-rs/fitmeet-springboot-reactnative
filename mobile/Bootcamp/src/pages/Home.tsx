import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { PlusIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';

import { Activity, ActivityType, UserProfile } from '../types';
import { getActivities, getTypes } from '../services/activityService';
import { getProfile } from '../services/userService';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';

import HomeHeader from '../components/Layout/Header';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import FloatingButton from '../components/Ui/FloatingButton';
import { Subtitle, LabelText, BodyText } from '../components/Ui/Typography';

const activityTypePlaceholder = require('../assets/images/activitytype_placeholder.jpg');
const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');

type HomeNav = StackNavigationProp<HomeStackParamList, 'Home'>;

export default function Home() {
  const navigation = useNavigation<HomeNav>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [activitiesData, typesData, profileData] = await Promise.all([
        getActivities({ page: 1, pageSize: 2 }),
        getTypes(),
        getProfile(),
      ]);
      setActivities(activitiesData.activities);
      setTypes(typesData);
      setProfile(profileData);
      Toast.show({
        type: 'success',
        text1: 'Login realizado com sucesso!',
        text2: `Bem-vindo de volta, ${profileData.name}! 🏋️`,
      });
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
    <View style={styles.container}>
      <HomeHeader profile={profile} onPressProfile={() => navigation.navigate('Profile')} />

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.sectionHeader}>
            <Subtitle>Suas Recomendações</Subtitle>
            <Pressable onPress={() => { /* TODO: navegar para lista completa */ }}>
              <LabelText style={styles.verMais}>Ver mais</LabelText>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{paddingHorizontal:16}}>
            <ActivityLargeCard
              isPrivate={item.private}
              imageSource={ resolveImageUrl(item.image) ? { uri: resolveImageUrl(item.image) } : activityPlaceholder }
              title={item.title}
              scheduledDate={item.scheduledDate}
              participantCount={item.participantCount}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        ListEmptyComponent={
          loading
            ? <ActivityIndicator size="large" color={colors.brand} style={styles.loader} />
            : <BodyText style={styles.emptyText}>Nenhuma atividade encontrada.</BodyText>
        }
        ListFooterComponent={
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
                  onPress={() => { /* TODO: navegar para atividades por categoria */ }}
                />
              )}
              ItemSeparatorComponent={() => <View style={styles.typesSeparator} />}
            />
          </View>
        }
      />

      <FloatingButton icon={PlusIcon} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 90,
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
