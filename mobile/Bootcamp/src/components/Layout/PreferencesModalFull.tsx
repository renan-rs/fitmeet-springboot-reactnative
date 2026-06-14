import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Modal as RNModal, Pressable,
  FlatList, useWindowDimensions 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaretLeftIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { ActivityType, UserPreference } from '../../types';
import { getTypes } from '../../services/activityService';
import { definePreferences } from '../../services/userService';
import { resolveImageUrl } from '../../utils/resolveImageUrl';
import { colors } from '../../assets/theme';
import { Title } from '../Ui/Typography';
import ActivityTypeBubble from '../Ui//ActivityTypeBubble';
import { ButtonDefault, ButtonTransparent } from '../Ui/CustomButtons';
import Loader from '../Ui/Loader';

const activityTypePlaceholder = require('../../assets/images/activitytype_placeholder.jpg');

interface PreferencesModalFullProps {
  visible: boolean;
  currentPreferences: UserPreference[];
  isHome?: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function PreferencesModalFull({ visible, currentPreferences, isHome, onClose, onSaved }: PreferencesModalFullProps) {
  const insets = useSafeAreaInsets();
  //const { width: screenWidth } = useWindowDimensions();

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
    <RNModal 
      visible={visible} 
      animationType="slide" 
      onRequestClose={onClose}
      transparent={false}
      presentationStyle='fullScreen'
      statusBarTranslucent={true}
    >
      <View style={[styles.modalContainer, { paddingTop: insets.top, paddingBottom: insets.bottom + 20}]}>
        <View style={styles.spacer} />
        {
          !isHome && (
            <Pressable onPress={onClose} hitSlop={8}>
              <CaretLeftIcon weight="bold" size={24} color={colors.textDisplay} />
            </Pressable>
          )
        }
        <Title style={isHome && {paddingTop:50}}>Selecione seu tipo favorito</Title>
        {loading ? (
          <Loader />
        ) : (
          <FlatList
            data={types}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            numColumns={2}
            columnWrapperStyle={styles.listColumnContent}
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
        <View style={[styles.footer]}>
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
  modalContainer: {
    flex:1,
    backgroundColor: '#ffffff',
    gap:30,
    paddingHorizontal:32
  },
  spacer:{
    height:10
  },
  listContent: {
    marginTop:10,
    flex:1,
    alignItems:'center',
    gap:30,
    //borderWidth:1
  },
  listColumnContent:{
    minWidth:'100%', 
    justifyContent:'space-between'
  },
  loader: {
    marginTop: 40,
  },
  footer: {
    marginTop: 'auto', // mantem o footer no bottom
    gap:20,
  },
  buttonsModal: {
    width:'auto',
    minWidth:'70%',
    alignSelf: 'center',
  }
});
