import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Modal as RNModal, Pressable,
  ActivityIndicator, useWindowDimensions,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaretLeftIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { ActivityType, UserPreference } from '../../types';
import { getTypes } from '../../services/activityService';
import { definePreferences } from '../../services/userService';
import { resolveImageUrl } from '../../utils/resolveImageUrl';
import { colors } from '../../assets/theme';
import { Title } from '../Ui/Typography';
import ActivityTypeBubble from '../Ui/ActivityTypeBubble';
import { ButtonDefault, ButtonTransparent } from '../Ui/CustomButtons';

const activityTypePlaceholder = require('../../assets/images/activitytype_placeholder.jpg');

interface PreferencesModalProps {
  visible: boolean;
  currentPreferences: UserPreference[];
  isHome?: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function PreferencesModal({ visible, currentPreferences, isHome, onClose, onSaved }: PreferencesModalProps) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const [types, setTypes] = useState<ActivityType[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedIds(currentPreferences.map((p) => p.typeId));
      loadTypes();
    }
  }, [visible]);

  async function loadTypes() {
    setLoading(true);
    try {
      const data = await getTypes();
      setTypes(data);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar tipos de atividade.' });
    } finally {
      setLoading(false);
    }
  }

  function toggleType(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      await definePreferences(selectedIds);
      Toast.show({ type: 'success', text1: 'Preferências salvas!' });
      onSaved();
      onClose();
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao salvar preferências.' });
    } finally {
      setSaving(false);
    }
  }

  //const columnWidth = screenWidth / 2;

  return (
    <RNModal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {
          !isHome && (
            <Pressable onPress={onClose} hitSlop={8}>
              <CaretLeftIcon size={24} color={colors.textDisplay} />
            </Pressable>
          )
        }
        <Title style={isHome && {paddingTop:50}}>Selecione seu tipo favorito</Title>

        {loading ? (
          <ActivityIndicator color={colors.brand} size="large" style={styles.loader} />
        ) : (
          <FlatList
            data={types}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const imgUri = resolveImageUrl(item.image);
              return (
                <View style={{}}>
                  <ActivityTypeBubble
                    large
                    title={item.name}
                    imageSource={imgUri ? { uri: imgUri } : activityTypePlaceholder}
                    selected={selectedIds.includes(item.id)}
                    onPress={() => toggleType(item.id)}
                  />
                </View>
              );
            }}
          />
        )}

        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <ButtonDefault
            title={saving ? 'Salvando...' : 'Salvar'}
            style={styles.buttonsModal}
            onPress={handleSave}
            disabled={saving}
          />
          {
            isHome && (
              <ButtonTransparent
              title='Pular'
              style={styles.buttonsModal}
              onPress={onClose}
              />
            )
          }
        </View>

      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 32,
    gap:43
  },
  loader: {
    marginTop: 40,
  },
  listContent: {
    flex:1,
    justifyContent:'space-evenly',
    alignItems:'center',
    paddingBottom: 24,
    flexWrap:'wrap',
    flexDirection:'row', 
    gap:20,
  },
  footer: {
    paddingTop: 16,
    gap:20
  },
  buttonsModal: {
    width:'90%', 
    alignSelf:'center'
  }
});
