import { View, FlatList, StyleSheet } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Subtitle } from './Typography'
import ActivityTypeBubble from './ActivityTypeBubble'
import { resolveImageUrl } from '../../utils/resolveImageUrl'
import { ActivityType } from '../../types'
import { getTypes } from '../../services/activityService'
import Toast from 'react-native-toast-message'
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeStackParamList } from '../../routes/types'

interface ActivityTypeListProps {
    title: string;
}

const activityTypePlaceholder = require('../../assets/images/activitytype_placeholder.jpg');

type HomeNav = StackNavigationProp<HomeStackParamList>;

export default function ActivityTypeList({title}: ActivityTypeListProps) {
    const navigation = useNavigation<HomeNav>();
    const [types, setTypes] = useState<ActivityType[]>([]);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
          const [typesData] = await Promise.all([getTypes()]);
          setTypes(typesData);
        } catch {
          Toast.show({
            type: 'error',
            text1: 'Erro ao carregar tipos de atividade',
            text2: 'Verifique sua conexão e tente novamente.',
          });
        }
      }

    return (
        <View style={styles.categoriesSection}>
            <Subtitle>{title}</Subtitle>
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
    )
}

const styles = StyleSheet.create({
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
    loader: {
        marginTop: 40,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
    },
});