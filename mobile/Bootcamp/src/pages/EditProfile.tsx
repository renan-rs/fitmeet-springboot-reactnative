import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Image, Pressable, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CaretLeftIcon, CameraIcon, NotePencilIcon } from 'phosphor-react-native';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import { AxiosError } from 'axios';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';
import { ActivityType, UserPreference } from '../types';
import { updateProfile, updateAvatar, getPreferences, deactivateAccount } from '../services/userService';
import { getTypes } from '../services/activityService';
import { requestGalleryPermission } from '../utils/requestGalleryPermission';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import useAppContext from '../hooks/useAppContext';
import { colors } from '../assets/theme';
import FormScreenContainer from '../components/Layout/FormScreenContainer';
import { Title, LabelText, SmallText } from '../components/Ui/Typography';
import { Input } from '../components/Ui/Input';
import { ButtonDefault, ButtonTransparent } from '../components/Ui/CustomButtons';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import PreferencesModal from '../components/Layout/PreferencesModal';

const profilePlaceholder = require('../assets/images/profile_temp.jpg');
const activityTypePlaceholder = require('../assets/images/activitytype_placeholder.jpg');

type NavProp = StackNavigationProp<HomeStackParamList, 'EditProfile'>;

export default function EditProfile() {
  const navigation = useNavigation<NavProp>();
  const { auth } = useAppContext();
  const user = auth.user;

  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState(false);
  const [email, setEmail] = useState(user?.email ?? '');
  const [emailError, setEmailError] = useState(false);
  const [password, setPassword] = useState('');

  const [preferences, setPreferences] = useState<UserPreference[]>([]);
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [prefsModalVisible, setPrefsModalVisible] = useState(false);

  const [avatarUri, setAvatarUri] = useState<string | null>(resolveImageUrl(user?.avatar));
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prefs, types] = await Promise.all([getPreferences(), getTypes()]);
      setPreferences(prefs);
      setActivityTypes(types);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar preferências.' });
    }
  }

  // function toggleType(id: string) {
  //   setSelectedTypeIds((prev) =>
  //     prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
  //   );
  // }

  async function handlePickAvatar() {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Toast.show({ type: 'error', text1: 'Permissão para acessar a galeria é necessária.' });
      return;
    }
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 0.8 });
    if (result.didCancel) return;
    if (result.errorCode) {
      Toast.show({ type: 'error', text1: 'Erro ao abrir a galeria.' });
      return;
    }
    const asset: Asset | undefined = result.assets?.[0];
    if (!asset?.uri) return;

    setAvatarUri(asset.uri); // preview imediato antes do upload
    setUploadingAvatar(true);
    try {
      await updateAvatar(asset.uri, asset.type ?? 'image/jpeg', asset.fileName ?? 'avatar.jpg');
      await auth.refreshUser();
      Toast.show({ type: 'success', text1: 'Foto atualizada!' });
    } catch {
      setAvatarUri(resolveImageUrl(user?.avatar)); // reverte preview se falhou
      Toast.show({ type: 'error', text1: 'Erro ao atualizar foto.' });
    } finally {
      setUploadingAvatar(false);
    }
  }

  function validateForm(): boolean {
    let isValid = true;
    if (name.trim() === '') { setNameError(true); isValid = false; }
    if (email.trim() === '') { setEmailError(true); isValid = false; }
    return isValid;
  }

  async function handleSave() {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const payload: { name?: string; email?: string; password?: string } = {};
      if (name.trim() !== user?.name) payload.name = name.trim();
      if (email.trim() !== user?.email) payload.email = email.trim();
      if (password.trim() !== '') payload.password = password;

      if (Object.keys(payload).length > 0) {
        await updateProfile(payload);
      }

      await auth.refreshUser();
      Toast.show({ type: 'success', text1: 'Perfil atualizado com sucesso!' });
      navigation.goBack();
    } catch (error) {
      const msg = error instanceof AxiosError ? error.response?.data?.error : undefined;
      Toast.show({ type: 'error', text1: 'Erro ao salvar', text2: msg ?? 'Tente novamente.' });
    } finally {
      setSaving(false);
    }
  }

  function handleDeactivate() {
    Alert.alert(
      'Desativar Conta',
      'Tem certeza que deseja desativar sua conta? Esta ação é irreversível.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deactivateAccount();
              auth.logout();
            } catch {
              Toast.show({ type: 'error', text1: 'Erro ao desativar conta.' });
            }
          },
        },
      ],
    );
  }

  return (
    <FormScreenContainer>
      <View style={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <CaretLeftIcon size={24} color={colors.textDisplay} />
          </Pressable>
          <Title style={styles.headerTitle}>Atualizar Perfil</Title>
          <View style={styles.headerSpacer} />
        </View>

        {/* Avatar com overlay de câmera — upload imediato ao selecionar */}
        <Pressable style={styles.avatarWrapper} onPress={handlePickAvatar} disabled={uploadingAvatar}>
          <Image
            source={avatarUri ? { uri: avatarUri } : profilePlaceholder}
            style={styles.avatar}
          />
          {uploadingAvatar ? (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator color={colors.white} size="large" />
            </View>
          ) : (
            <View style={styles.cameraOverlay}>
              <CameraIcon size={26} color={colors.white} weight="fill" />
            </View>
          )}
        </Pressable>

        {/* Formulário — salvo via PUT /user/update */}
        <View style={styles.form}>
          <Input.Root isError={nameError}>
            <Input.Label required>Nome Completo</Input.Label>
            <Input.TextInput
              value={name}
              onChangeText={(t) => { setName(t); setNameError(false); }}
              placeholder="Ex.: Joao Pessoa"
            />
            <Input.ErrorMessage>O nome é obrigatório</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={false}>
            <Input.Label>CPF</Input.Label>
            <Input.TextInput
              value={user?.cpf ?? ''}
              editable={false}
              style={styles.disabledInput}
              placeholder="CPF"
            />
          </Input.Root>

          <Input.Root isError={emailError}>
            <Input.Label required>E-mail</Input.Label>
            <Input.TextInput
              value={email}
              onChangeText={(t) => { setEmail(t); setEmailError(false); }}
              placeholder="Ex.: nome@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input.ErrorMessage>O e-mail é obrigatório</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={false}>
            <Input.Label>Senha</Input.Label>
            <Input.TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Ex.: nome123"
              secureTextEntry
              autoCapitalize="none"
            />
          </Input.Root>
        </View>

        {/* Preferências — exibe apenas as preferências do usuário (selected=true) */}
        <View style={styles.prefsSection}>
          <View style={styles.prefsHeader}>
            <Title style={styles.prefsTitle}>Preferências</Title>
            <Pressable onPress={() => setPrefsModalVisible(true)} hitSlop={8}>
              <NotePencilIcon size={22} color={colors.textDisplay} />
            </Pressable>
          </View>
          {preferences.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.prefsList}
            >
              {preferences.map((pref) => {
                const type = activityTypes.find((t) => t.id === pref.typeId);
                const imgUri = resolveImageUrl(type?.image);
                return (
                  <ActivityTypeBubble
                    key={pref.typeId}
                    title={pref.typeName}
                    imageSource={imgUri ? { uri: imgUri } : activityTypePlaceholder}
                    selected={false}
                  />
                );
              })}
            </ScrollView>
          ) : (
            <SmallText style={styles.prefsEmpty}>Nenhuma preferência definida.</SmallText>
          )}
        </View>

        {/* Ações */}
        <ButtonDefault
          title={saving ? 'Salvando...' : 'Salvar'}
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        />

        <ButtonTransparent 
          title='Desativar Conta'
          onPress={handleDeactivate}
        />

      </View>

      <PreferencesModal
        visible={prefsModalVisible}
        currentPreferences={preferences}
        onClose={() => setPrefsModalVisible(false)}
        onSaved={loadData}
      />
    </FormScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 40,
  },

  // ── Header ───────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 24,
  },

  // ── Avatar ────────────────────────────────────────────────────────────────
  avatarWrapper: {
    alignSelf: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  uploadingOverlay: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },

  // ── Form ──────────────────────────────────────────────────────────────────
  form: {
    gap: 16,
    marginBottom: 32,
  },
  disabledInput: {
    opacity: 0.5,
  },

  // ── Preferências ──────────────────────────────────────────────────────────
  prefsSection: {
    marginBottom: 32,
    gap: 16,
  },
  prefsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prefsTitle: {
    color: colors.textDisplay,
  },
  prefsList: {
    gap: 16,
    paddingVertical: 4,
  },
  prefsEmpty: {
    color: colors.textHint,
  },

  // ── Ações ─────────────────────────────────────────────────────────────────
  saveButton: {
    width: '85%',
    alignSelf:'center',
    marginBottom: 16,
  },
});
