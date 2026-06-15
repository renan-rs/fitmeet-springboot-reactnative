import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';
import { Activity } from '../types';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';

import CommonHeader from '../components/Layout/CommonHeader';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import { BodyText } from '../components/Ui/Typography';
import Loader from '../components/Ui/Loader';

const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');

type NavProp = StackNavigationProp<HomeStackParamList, 'ActivityList'>;
type RouteProps = RouteProp<HomeStackParamList, 'ActivityList'>;

const PAGE_SIZE = 10;

export default function ActivityList() {
  const navigation = useNavigation<NavProp>();
  const { params } = useRoute<RouteProps>();

  const isStatic = !!params.items;

  const [activities, setActivities] = useState<Activity[]>(params.items ?? []);
  const [loading, setLoading] = useState(!isStatic);
  const [loadingMore, setLoadingMore] = useState(false);
  // refs para evitar stale closure e chamadas concorrentes
  const isFetchingRef = useRef(false);
  const hasMoreRef = useRef(!isStatic);
  const pageRef = useRef(1);

  useEffect(() => {
    if (!isStatic) {
      loadPage(1, true);
    }
  }, []);

  async function loadPage(pageNum: number, reset = false) {
    if (!params.fetcher || isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);
    try {
      const result = await params.fetcher({ page: pageNum, pageSize: PAGE_SIZE });
      setActivities(prev => reset ? result.activities : [...prev, ...result.activities]);
      hasMoreRef.current = result.next !== 0;
      pageRef.current = pageNum;
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar atividades.' });
    } finally {
      setLoading(false);
      setLoadingMore(false);
      isFetchingRef.current = false;
    }
  }

  function handleEndReached() {
    if (hasMoreRef.current && !isFetchingRef.current) {
      loadPage(pageRef.current + 1);
    }
  }

  return (
    <View style={styles.container}>
      <CommonHeader title={params.title} onBack={() => navigation.goBack()} />

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        ListHeaderComponent={loading ? <Loader /> : null}
        ListEmptyComponent={
          !loading ? (
            <BodyText style={styles.emptyText}>Nenhuma atividade encontrada.</BodyText>
          ) : null
        }
        ListFooterComponent={
          loadingMore
            ? <ActivityIndicator color={colors.brand} style={styles.footer} />
            : <View style={{ height: 48 }} />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => {
          const uri = resolveImageUrl(item.image);
          return (
            <View style={styles.cardWrapper}>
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
      />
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
    paddingVertical: 16,
    gap:16
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  separator: {
    height: 24,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: colors.textHint,
  },
  footer: {
    marginVertical: 16,
  },
});
