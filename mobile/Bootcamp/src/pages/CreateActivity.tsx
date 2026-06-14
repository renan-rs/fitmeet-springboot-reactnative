import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Image, Pressable, ScrollView, Alert,
  ActivityIndicator, Platform, TouchableWithoutFeedback, Keyboard,
  KeyboardAvoidingView,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CameraIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';
import { Activity, ActivityType } from '../types';
import { createActivity, updateActivity, deleteActivity, getTypes } from '../services/activityService';
import { requestGalleryPermission } from '../utils/requestGalleryPermission';
import { requestLocationPermission } from '../utils/requestLocationPermission';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';
import Container from '../components/Layout/Container';
import CommonHeader from '../components/Layout/CommonHeader';
import { Input } from '../components/Ui/Input';
import { ButtonDefault, ButtonTransparent } from '../components/Ui/CustomButtons';
import { BodyText, LabelText, Subtitle, SmallText } from '../components/Ui/Typography';
import ActivityTypeBubble from '../components/Ui/ActivityTypeBubble';
import FormScreenContainer from '../components/Layout/FormScreenContainer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const activityTypePlaceholder = require('../assets/images/activitytype_placeholder.jpg');

type NavProp = StackNavigationProp<HomeStackParamList>;

const MAP_DELTA = { latitudeDelta: 0.01, longitudeDelta: 0.01 };

function buildRegion(lat: number, lng: number): Region {
  return { latitude: lat, longitude: lng, ...MAP_DELTA };
}

function formatDate(date: Date): string {
  return `${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export default function CreateActivity() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const isEditMode = route.name === 'EditActivity';
  const editParams = isEditMode
    ? (route.params as { activity: Activity; onSave?: (updated: Activity) => void })
    : undefined;
  const editActivity = editParams?.activity;
  const onSave = editParams?.onSave;

  const [title, setTitle] = useState(editActivity?.title ?? '');
  const [titleError, setTitleError] = useState(false);
  const [description, setDescription] = useState(editActivity?.description ?? '');
  const [descriptionError, setDescriptionError] = useState(false);
  const [scheduledDate, setScheduledDate] = useState<Date | null>(
    editActivity ? new Date(editActivity.scheduledDate) : null,
  );
  const [scheduledDateError, setScheduledDateError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState<'date' | 'time'>('date');
  const [isPrivate, setIsPrivate] = useState(editActivity?.private ?? false);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [typeError, setTypeError] = useState(false);
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [image, setImage] = useState<Asset | null>(null);
  const [imageError, setImageError] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(
    editActivity?.image ? resolveImageUrl(editActivity.image) : null,
  );
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(
    editActivity?.address ?? null,
  );
  const [region, setRegion] = useState<Region | null>(
    editActivity?.address
      ? buildRegion(editActivity.address.latitude, editActivity.address.longitude)
      : null,
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTypes();
    if (!editActivity) {
      loadCurrentLocation();
    }
  }, []);

  async function loadTypes() {
    try {
      const data = await getTypes();
      setActivityTypes(data);
      if (editActivity?.type) {
        const match = data.find(
          (t) => t.id === editActivity.type || t.name === editActivity.type,
        );
        if (match) setSelectedTypeId(match.id);
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao carregar categorias.' });
    } finally {
      setLoadingTypes(false);
    }
  }

  async function loadCurrentLocation() {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) return;
    Geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCoordinates(coords);
        setRegion(buildRegion(coords.latitude, coords.longitude));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  }

  async function handlePickImage() {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Toast.show({ type: 'error', text1: 'Permissão para a galeria é necessária.' });
      return;
    }
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 0.8 });
    if (result.didCancel) return;
    if (result.errorCode) {
      Toast.show({ type: 'error', text1: 'Erro ao abrir galeria.' });
      return;
    }
    const asset = result.assets?.[0];
    if (asset) {
      setImage(asset);
      setImageUri(asset.uri ?? null);
      setImageError(false);
    }
  }

  function handleMapPress(e: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) {
    const coords = e.nativeEvent.coordinate;
    setCoordinates(coords);
    setRegion(buildRegion(coords.latitude, coords.longitude));
  }

  function handleOpenDatePicker() {
    setDatePickerMode('date');
    setShowDatePicker(true);
  }

  function handleDateChange(event: DateTimePickerEvent, selectedDate?: Date) {
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      setDatePickerMode('date');
      return;
    }
    const picked = selectedDate ?? scheduledDate ?? new Date();
    if (datePickerMode === 'date') {
      setScheduledDate(picked);
      setDatePickerMode('time');
    } else {
      if (picked.getTime() <= Date.now()) {
        Toast.show({ type: 'error', text1: 'Data inválida', text2: 'Selecione uma data e hora no futuro.' });
        setScheduledDateError('A data e hora selecionadas já passaram');
        setShowDatePicker(false);
        setDatePickerMode('date');
        return;
      }
      setScheduledDate(picked);
      setScheduledDateError(null);
      setShowDatePicker(false);
      setDatePickerMode('date');
    }
  }

  function validateForm(): boolean {
    let valid = true;
    if (!imageUri) { setImageError(true); valid = false; }
    if (title.trim() === '') { setTitleError(true); valid = false; }
    if (description.trim() === '') { setDescriptionError(true); valid = false; }
    if (!scheduledDate) { 
      setScheduledDateError('Selecione a data e hora do evento'); 
      valid = false; 
    } else if (scheduledDate.getTime() <= Date.now()) { 
      setScheduledDateError('A data e hora selecionadas já passaram'); 
      valid = false;
    }
    if (!selectedTypeId) { setTypeError(true); valid = false; }
    if (!coordinates) {
      Toast.show({ type: 'error', text1: 'Selecione o ponto de encontro no mapa.' });
      valid = false;
    }
    return valid;
  }

  async function handleSave() {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('typeId', selectedTypeId!);
      formData.append('address', JSON.stringify(coordinates));
      formData.append('scheduledDate', scheduledDate!.toISOString());
      formData.append('private', String(isPrivate));
      if (image?.uri) {
        formData.append('image', {
          uri: image.uri,
          type: image.type ?? 'image/jpeg',
          name: image.fileName ?? 'image.jpg',
        } as any);
      }

      if (isEditMode && editActivity) {
        const updatedActivity = await updateActivity(editActivity.id, formData);
        Toast.show({ type: 'success', text1: 'Atividade atualizada!' });
        onSave?.(updatedActivity);
        navigation.goBack();
      } else {
        await createActivity(formData);
        Toast.show({ type: 'success', text1: 'Atividade criada!' });
        navigation.goBack();
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao salvar atividade.' });
    } finally {
      setSaving(false);
    }
  }

  function handleCancelActivity() {
    if (!editActivity) return;
    Alert.alert(
      'Cancelar Atividade',
      'Tem certeza que deseja cancelar esta atividade? Esta ação é irreversível.',
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Cancelar Atividade',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteActivity(editActivity.id);
              Toast.show({ type: 'success', text1: 'Atividade cancelada.' });
              navigation.goBack();
            } catch {
              Toast.show({ type: 'error', text1: 'Erro ao cancelar atividade.' });
            }
          },
        },
      ],
    );
  }

  return (
    <Container>
      <CommonHeader
        title={isEditMode ? 'Editar atividade' : 'Cadastrar atividade'}
        onBack={navigation.goBack}
      />

      <FormScreenContainer paddHorizontal={20}>
          {/* Image picker */}
          <Pressable
            style={[styles.imagePicker, imageError && styles.imagePickerError]}
            onPress={handlePickImage}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
            ) : (
              <CameraIcon size={40} color={imageError ? colors.danger : colors.textHint} />
            )}
          </Pressable>
          {imageError && (
            <SmallText style={styles.imageErrorText}>Selecione uma imagem para a atividade</SmallText>
          )}

          <View style={styles.form}>
            {/* Título */}
            <Input.Root isError={titleError}>
              <Input.Label required>Título</Input.Label>
              <Input.TextInput
                value={title}
                onChangeText={(t) => { setTitle(t); setTitleError(false); }}
                placeholder="Ex.: Corrida no parque"
              />
              <Input.ErrorMessage>O título é obrigatório</Input.ErrorMessage>
            </Input.Root>

            {/* Descrição */}
            <Input.Root isError={descriptionError}>
              <Input.Label required>Descrição</Input.Label>
              <Input.TextInput
                value={description}
                onChangeText={(t) => { setDescription(t); setDescriptionError(false); }}
                placeholder="Descreva a atividade..."
                multiline
                numberOfLines={3}
                style={styles.multilineInput}
              />
              <Input.ErrorMessage>A descrição é obrigatória</Input.ErrorMessage>
            </Input.Root>

            {/* Data do Evento */}
            <View style={styles.fieldGroup}>
              <LabelText>
                Data do Evento{' '}
                <LabelText style={{ color: colors.danger }}>*</LabelText>
              </LabelText>
              <Pressable
                style={[styles.dateInput, !!scheduledDateError && styles.dateInputError]}
                onPress={handleOpenDatePicker}
              >
                <BodyText style={scheduledDate ? styles.dateText : styles.datePlaceholder}>
                  {scheduledDate ? formatDate(scheduledDate) : 'Selecione uma data e hora'}
                </BodyText>
              </Pressable>
              {scheduledDateError && (
                <SmallText style={styles.fieldErrorText}>{scheduledDateError}</SmallText>
              )}
            </View>

            {/* Ponto de Encontro */}
            <View style={styles.fieldGroup}>
              <LabelText style={styles.sectionLabel}>Ponto de Encontro</LabelText>
              <View style={styles.mapContainer}>
                {region ? (
                  <MapView
                    style={styles.map}
                    region={region}
                    onRegionChangeComplete={(r) => setRegion(r)}
                    onPress={handleMapPress}
                    onLongPress={handleMapPress}
                    showsUserLocation
                    loadingEnabled
                    zoomEnabled
                    zoomControlEnabled
                  >
                    {coordinates && (
                      <Marker
                        coordinate={coordinates}
                        draggable
                        onDragEnd={handleMapPress}
                      />
                    )}
                  </MapView>
                ) : (
                  <View style={styles.mapPlaceholder}>
                    <ActivityIndicator color={colors.brand} />
                    <SmallText style={{ marginTop: 8 }}>Obtendo localização...</SmallText>
                  </View>
                )}
              </View>
            </View>

            {/* Visibilidade */}
            <View style={styles.fieldGroup}>
              <LabelText>Visibilidade</LabelText>
              <View style={styles.visibilityToggle}>
                <Pressable
                  style={[styles.visibilityBtn, isPrivate && styles.visibilityBtnActive]}
                  onPress={() => setIsPrivate(true)}
                >
                  <SmallText style={[styles.visibilityBtnText, isPrivate && styles.visibilityBtnTextActive]}>
                    Privado
                  </SmallText>
                </Pressable>
                <Pressable
                  style={[styles.visibilityBtn, !isPrivate && styles.visibilityBtnActive]}
                  onPress={() => setIsPrivate(false)}
                >
                  <SmallText style={[styles.visibilityBtnText, !isPrivate && styles.visibilityBtnTextActive]}>
                    Público
                  </SmallText>
                </Pressable>
              </View>
            </View>

            {/* Categorias */}
            <View style={styles.categoriesSection}>
              <Subtitle>Categorias</Subtitle>
              {typeError && (
                <SmallText style={styles.errorText}>Selecione uma categoria</SmallText>
              )}
              {loadingTypes ? (
                <ActivityIndicator color={colors.brand} />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoriesList}
                  nestedScrollEnabled

                >
                  {activityTypes.map((type) => {
                    const imgUri = resolveImageUrl(type.image);
                    return (
                      <ActivityTypeBubble
                        key={type.id}
                        title={type.name}
                        imageSource={imgUri ? { uri: imgUri } : activityTypePlaceholder}
                        selected={selectedTypeId === type.id}
                        onPress={() => { setSelectedTypeId(type.id); setTypeError(false); }}
                      />
                    );
                  })}
                </ScrollView>
              )}
            </View>

            {/* <ButtonDefault
              title={saving ? 'Salvando...' : 'Salvar'}
              style={styles.actionBtn}
              onPress={handleSave}
              disabled={saving}
            />

            {isEditMode && (
              <ButtonTransparent
                title="Cancelar Atividade"
                style={styles.actionBtn}
                onPress={handleCancelActivity}
              />
            )} */}
          </View>
      </FormScreenContainer>

      {showDatePicker && (
        <DateTimePicker
          value={scheduledDate ?? new Date()}
          mode={datePickerMode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      {/* Área de ação fixa no rodapé */}
      {/* <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}> */}
        <View style={[styles.actionContainer, { paddingBottom: insets.bottom + 16 }]}>
          <ButtonDefault
              title={saving ? 'Salvando...' : 'Salvar'}
              onPress={handleSave}
              disabled={saving}
            />

            {isEditMode && (
              <ButtonTransparent
                title="Cancelar Atividade"
                onPress={handleCancelActivity}
              />
            )}
        </View>
      {/* </KeyboardAvoidingView> */}
    </Container>
  );
}

const styles = StyleSheet.create({
  // content: {
  //   paddingHorizontal:24,
  //   paddingTop:20,
  //   paddingBottom: 40,
  // },
  // scrollContent: {
  //   paddingBottom: 40,
  // },
  imagePicker: {
    marginBottom: 30,
    height: 205,
    borderRadius: 20,
    backgroundColor: 'rgba(217,217,217,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  imagePickerError: {
    borderColor: colors.danger,
  },
  imageErrorText: {
    color: colors.danger,
    marginBottom: 22,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  form: {
    //paddingHorizontal: 24,
    gap: 18,
    //paddingBottom: 20,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    //borderWidth:1,
    //borderColor: colors.inputBorder,
    //borderRadius: 8,
    //paddingTop: 20,
    //paddingHorizontal: 20,
    //padding:20
  },
  fieldGroup: {
    gap: 6,
  },
  sectionLabel: {
    color: '#3a4750',
  },
  dateInput: {
    width: '100%',
    height: 56,
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    paddingHorizontal: 20,
  },
  dateInputError: {
    borderColor: colors.danger,
  },
  dateText: {
    color: colors.textBody,
  },
  datePlaceholder: {
    color: colors.textHint,
  },
  fieldErrorText: {
    color: colors.danger,
  },
  mapContainer: {
    height: 188,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  visibilityToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  visibilityBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 6,
    //borderWidth: 1,
    //borderColor: colors.border,
    backgroundColor: 'rgba(105, 105, 105, 0.1)',
  },
  visibilityBtnActive: {
    backgroundColor: '#000',
    //borderColor: colors.brand,
  },
  visibilityBtnText: {
    color: colors.textBody,
    fontFamily: 'DMSans-SemiBold',
  },
  visibilityBtnTextActive: {
    color: '#ffffff',
  },
  categoriesSection: {
    gap: 12,
  },
  categoriesList: {
    gap: 16,
    paddingVertical: 4,
  },
  actionContainer: {
    //paddingHorizontal: 16,
    width:'80%',
    alignSelf:'center',
    paddingTop: 12,
    backgroundColor: colors.white,
    gap:10
  },
  actionBtn: {
    //width: '85%',
    //alignSelf: 'center',
  },
  errorText: {
    color: colors.danger,
  },
  
});
