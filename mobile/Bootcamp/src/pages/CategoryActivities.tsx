import React, { useCallback, useEffect, useState } from 'react';
import {
  View, StyleSheet, Pressable, SectionList
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';
import { Activity, ActivityType } from '../types';
import { getActivities, getTypes, getCreatorActivitiesAll } from '../services/activityService';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';

import CommonHeader from '../components/Layout/CommonHeader';
import ActivityLargeCard from '../components/Activity/ActivityLargeCard';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import { Subtitle, LabelText, BodyText } from '../components/Ui/Typography';
import Loader from '../components/Ui/Loader';

const activityTypePlaceholder = require('../assets/images/activitytype_placeholder.jpg');
const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');

type NavProp = StackNavigationProp<HomeStackParamList, 'CategoryActivities'>;
type RouteProps = RouteProp<HomeStackParamList, 'CategoryActivities'>;

type Section = { title: string; data: Activity[] };

export default function CategoryActivities() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();

  const [selectedTypeId, setSelectedTypeId] = useState(route.params.typeId);
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [myActivities, setMyActivities] = useState<Activity[]>([]);
  const [communityActivities, setCommunityActivities] = useState<Activity[]>([]);
  const [hasMoreCommunity, setHasMoreCommunity] = useState(false);
  const [loading, setLoading] = useState(true);

  const selectedType = types.find((t) => t.id === selectedTypeId);

  const sections: Section[] = loading
    ? []
    : [
        { title: 'Suas atividades', data: myActivities.slice(0, 2) },
        { title: 'Atividades da comunidade', data: communityActivities },
      ];

  useEffect(() => {
    loadTypes();
  }, []);

  useEffect(() => {
    if (types.length > 0) {
      loadActivities();
    }
  }, [selectedTypeId, types]);

  // pra rerender quando volta após abrir e editar uma atividade
  useFocusEffect(
    useCallback(() => {
      if (types.length > 0) {
        loadActivities();
      }
    }, [types, selectedTypeId])
  );

  async function loadTypes() {
    try {
      const data = await getTypes();
      setTypes(data);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar categorias.' });
    }
  }

  async function loadActivities() {
    setLoading(true);
    try {
      const typeName = types.find((t) => t.id === selectedTypeId)?.name;

      const [allMine, community] = await Promise.all([
        getCreatorActivitiesAll(),
        getActivities({ typeId: selectedTypeId, page: 1, pageSize: 2 }),
      ]);

      setMyActivities(typeName ? allMine.filter((a) => a.type === typeName) : allMine);
      setCommunityActivities(community.activities);
      setHasMoreCommunity(community.next !== 0);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar atividades.' });
    } finally {
      setLoading(false);
    }
  }

  function renderActivityItem(item: Activity) {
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
  }

  return (
    <View style={styles.container}>
      <CommonHeader
        title={selectedType?.name ?? 'Categoria'}
        onBack={() => navigation.goBack()}
      />

      {/* Tipos de atividade — fixo acima do SectionList */}
      <View style={styles.categoriesSection}>
        <Subtitle style={{paddingHorizontal:16}}>Categorias</Subtitle>
        <FlatList
          data={types}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typesListContent}
          renderItem={({ item }) => {
            const imgUri = resolveImageUrl(item.image);
            return (
              <ActivityTypeBubble
                title={item.name}
                imageSource={imgUri ? { uri: imgUri } : activityTypePlaceholder}
                selected={item.id === selectedTypeId}
                onPress={() => setSelectedTypeId(item.id)}
              />
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.typesSeparator} />}
          style={styles.typesList}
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
        renderSectionHeader={({ section }) => {
          const isMine = section.title === 'Suas atividades';
          const showMore = isMine ? myActivities.length > 2 : hasMoreCommunity;
          return (
            <View style={styles.sectionHeader}>
              <Subtitle>{section.title}</Subtitle>
              {showMore && (
                <Pressable onPress={() => {
                  if (isMine) {
                    navigation.navigate('ActivityList', {
                      title: 'Suas atividades',
                      items: myActivities,
                    });
                  } else {
                    navigation.navigate('ActivityList', {
                      title: 'Atividades da comunidade',
                      fetcher: (p) => getActivities({ ...p, typeId: selectedTypeId }),
                    });
                  }
                }}>
                  <LabelText style={styles.verMais}>Ver mais</LabelText>
                </Pressable>
              )}
            </View>
          );
        }}
        renderItem={({ item }) => renderActivityItem(item)}
        renderSectionFooter={({ section }) => {
          if (section.data.length > 0) return null;
          return (
            <BodyText style={styles.emptyText}>
              {section.title === 'Suas atividades'
                ? 'Nenhuma atividade criada nesta categoria.'
                : 'Nenhuma atividade da comunidade nesta categoria.'}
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

  // ── Tipos ─────────────────────────────────────────────────────────────────
  categoriesSection: {
    marginTop: 20,
    gap: 10,
  },
  typesList: {
    flexGrow: 0,
  },
  typesListContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 16,
  },
  typesSeparator: {
    width: 6,
  },

  // ── Lista ─────────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal:16,
    paddingBottom: 0,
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
  cardWrapper: {
    paddingHorizontal: 16,
  },
  itemSeparator: {
    height: 24,
  },
  emptyText: {
    color: colors.textHint,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
});
