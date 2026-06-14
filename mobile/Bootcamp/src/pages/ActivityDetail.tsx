import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, ScrollView, Pressable, Text,
  Platform, KeyboardAvoidingView,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import {
  HeartIcon, XIcon
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { HomeStackParamList } from '../routes/types';
import { Activity, Participant } from '../types';
import {
  getActivityParticipants,
  subscribeActivity,
  unsubscribeActivity,
  approveParticipant,
  checkIn,
  concludeActivity,
} from '../services/activityService';
import useAppContext from '../hooks/useAppContext';
import { resolveImageUrl } from '../utils/resolveImageUrl';
import { colors } from '../assets/theme';
import { ButtonDefault } from '../components/Ui/CustomButtons';
import { LabelText, LabelTextBig, SmallText } from '../components/Ui/Typography';
import ParticipantBubble from '../components/Ui/ParticipantBubble';
import { Input } from '../components/Ui/Input';
import HeroHeader from '../components/Layout/HeroHeader';
import Container from '../components/Layout/Container';
import Loader from '../components/Ui/Loader';
import FormScreenContainer from '../components/Layout/FormScreenContainer';

const profilePlaceholder = require('../assets/images/profile_temp.jpg');

type NavProp = StackNavigationProp<HomeStackParamList, 'ActivityDetail'>;
type RouteProps = RouteProp<HomeStackParamList, 'ActivityDetail'>;

function isNearOrStarted(scheduledDate: string): boolean {
  return Date.now() >= new Date(scheduledDate).getTime() - 30 * 60 * 1000;
}

export default function ActivityDetail() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { auth } = useAppContext();

  const [activity, setActivity] = useState<Activity>(route.params.activity);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [status, setStatus] = useState(activity.userSubscriptionStatus ?? null);
  const [checkInCode, setCheckInCode] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);
  const [participantCount, setParticipantCount] = useState(activity.participantCount);

  const userId = auth.user?.id;
  const isCreator = activity.creator.id === userId;
  const isNear = isNearOrStarted(activity.scheduledDate);
  const isEnded = !!activity.completedAt;
  const isCancelled = !!activity.deletedAt;
  const isStarted = Date.now() >= new Date(activity.scheduledDate).getTime();

  const imageUri = resolveImageUrl(activity.image);
  const creatorAvatarUri = resolveImageUrl(activity.creator.avatar);

  const approvedParticipants = participants.filter(
    (p) => p.subscriptionStatus === 'APPROVED' && p.userId !== activity.creator.id,
  );
  const allNonCreatorParticipants = participants.filter(
    (p) => p.userId !== activity.creator.id,
  );
  const shownParticipants = isCreator ? allNonCreatorParticipants : approvedParticipants;

  const showCheckInInline = !isCreator && status === 'APPROVED' && isStarted && !isEnded && !isCancelled;
  const showCreatorCode = isCreator && isNear && !isEnded && !isCancelled;

  useEffect(() => {
    console.log(`Activity ID: ${activity.id}`);
    loadParticipants();
  }, []);


  async function loadParticipants() {
    setLoadingParticipants(true);
    try {
      const data = await getActivityParticipants(activity.id);
      setParticipants(data);
      const me = data.find((p) => p.userId === userId);
      if (me?.confirmedAt) setCheckedIn(true);
    } catch {
      // silencioso
    } finally {
      setLoadingParticipants(false);
    }
  }

  async function handleSubscribe() {
    setActionLoading(true);
    try {
      await subscribeActivity(activity.id);
      setStatus(activity.private ? 'WAITING' : 'APPROVED');
      if (!activity.private) setParticipantCount((c) => c + 1);
      loadParticipants();
      Toast.show({ type: 'success', text1: 'Inscrição realizada.' });
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao participar da atividade.' });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUnsubscribe() {
    setActionLoading(true);
    try {
      await unsubscribeActivity(activity.id);
      setStatus(null);
      setParticipantCount((c) => Math.max(0, c - 1));
      loadParticipants();
      Toast.show({ type: 'success', text1: 'Desinscrição realizada.' });
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao desinscrever.' });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!checkInCode.trim()) return;
    setActionLoading(true);
    try {
      await checkIn(activity.id, checkInCode.trim());
      setCheckedIn(true);
      auth.refreshUser();
      Toast.show({ type: 'success', text1: 'Presença confirmada!' });
    } catch {
      Toast.show({ type: 'error', text1: 'Código inválido.' });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleConclude() {
    setActionLoading(true);
    try {
      await concludeActivity(activity.id);
      setActivity((prev) => ({ ...prev, completedAt: new Date().toISOString() }));
      auth.refreshUser();
      Toast.show({ type: 'success', text1: 'Atividade finalizada!' });
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao finalizar atividade.' });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleApprove(participantId: string, approved: boolean) {
    try {
      await approveParticipant(activity.id, participantId, approved);
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === participantId
            ? { ...p, subscriptionStatus: approved ? 'APPROVED' : 'REJECTED' }
            : p,
        ),
      );
      if (approved) setParticipantCount((c) => c + 1);
    } catch {
      Toast.show({ type: 'error', text1: 'Erro ao atualizar participante.' });
    }
  }

  const handleEditPress = (isCreator && !isEnded && !isCancelled)
    ? () => {
        if (isNear) {
          Toast.show({ type: 'info', text1: 'Não é possível editar. Falta 30 minutos!', text2: 'A atividade está prestes a começar ou já começou.' });
          return;
        }
        navigation.navigate('EditActivity', {
          activity,
          onSave: (updated: Activity) => {
            setActivity(updated);
            setParticipantCount(updated.participantCount);
          },
        });
      }
    : undefined;

  function renderActionArea() {
    if (isCreator) {
      if (isEnded) {
        //return <ButtonDefault title="Atividade finalizada" disabled />;
        return null;
      }
      if (isCancelled) return null;
      if (isStarted) {
        return (
          <ButtonDefault
            title="Finalizar Atividade"
            onPress={handleConclude}
            disabled={actionLoading}
          />
        );
      }
      return null;
    }

    if (isCancelled) return null;
    if (isEnded) {
      return (
        <View style={styles.endedParticipantBtn}>
          <Text style={styles.endedParticipantText}>Atividade finalizada</Text>
        </View>
      );
    }
    if (showCheckInInline) return null;
    if (status === 'REJECTED') {
      return (
        <View style={styles.dangerBtn}>
          <Text style={styles.dangerBtnText}>Inscrição Negada</Text>
        </View>
      );
    }
    if (isStarted) {
      //return <ButtonDefault title="Atividade em andamento" disabled />;
      return (
        <View style={styles.endedParticipantBtn}>
          <Text style={styles.endedParticipantText}>Atividade em andamento</Text>
        </View>
      );
    }
    if (status === null) {
      return <ButtonDefault title="Participar" onPress={handleSubscribe} disabled={actionLoading} />;
    }
    if (status === 'WAITING') {
      return <ButtonDefault title="Aguardando aprovação" disabled />;
    }
    if (status === 'APPROVED') {
      return <ButtonDefault title="Sair" onPress={handleUnsubscribe} disabled={actionLoading} />;
    }
    return null;
  }

  const actionNode = renderActionArea();

  const formattedDate = isEnded
    ? 'Atividade Finalizada'
    : new Date(activity.scheduledDate).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

  return (
    <Container>
      {/* Hero image com botão voltar */}
      <HeroHeader 
        isPrivate={activity.private}
        imageUrl={imageUri}
        formattedDate={formattedDate}
        participantCount={participantCount}
        onBack={navigation.goBack}
        onEdit={handleEditPress}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
      {/* <FormScreenContainer> */}
        <View style={styles.content}>
          {/* Código de confirmação — criador, quando isNear */}
          {showCreatorCode && (
            <View style={styles.confirmationBox}>
              <LabelText style={styles.confirmationLabel}>Código de Confirmação</LabelText>
              <Text style={styles.confirmationCode}>{activity.confirmationCode}</Text>
            </View>
          )}

          {/* Check-in inline — participante APPROVED + isNear */}
          {showCheckInInline && (
            <View style={styles.checkInBox}>
              <Input.Root>
                <Input.Label>Código de Confirmação</Input.Label>
                <Input.TextInput
                  value={checkedIn ? '' : checkInCode}
                  onChangeText={setCheckInCode}
                  placeholder={checkedIn ? 'Presença confirmada' : ''}
                  editable={!checkedIn}
                  autoCapitalize="characters"
                />
              </Input.Root>
              {!checkedIn && (
                <ButtonDefault
                  title="Confirmar Presença"
                  style={styles.checkInBoxButton}
                  onPress={handleCheckIn}
                  disabled={!checkInCode.trim() || actionLoading}
                />
              )}
            </View>
          )}

          {/* Título e descrição */}
          <View style={[styles.contentPad, {gap:33}]}>
            <LabelTextBig>{activity.title}</LabelTextBig>
            <SmallText>{activity.description}</SmallText>
          </View>

          {/* Ponto de encontro */}
          <View style={[styles.contentPad, {marginTop:26}]}>
            <LabelTextBig>Ponto de encontro</LabelTextBig>
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                loadingEnabled
                scrollEnabled={false}
                zoomEnabled={false}
                cameraZoomRange={{minCenterCoordinateDistance: 17, maxCenterCoordinateDistance: 17}}
                minZoomLevel={17}
                initialRegion={{
                  ...activity.address,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker 
                  coordinate={activity.address} 
                  title={activity.title}
                  description={activity.description}
                />
              </MapView>
            </View>
            
          </View>

          {/* Participantes */}
          <View style={styles.contentPad}>
            <LabelTextBig>Participantes</LabelTextBig>

            <ParticipantBubble
              name={activity.creator.name}
              isCreator
              imageSource={creatorAvatarUri ? { uri: creatorAvatarUri } : profilePlaceholder}
            />

            {loadingParticipants ? (
              <Loader />
            ) : shownParticipants.length === 0 ? (
              <SmallText style={styles.emptyParticipants}>Nenhum participante ainda.</SmallText>
            ) : (
              shownParticipants.map((p) => {
                const pAvatarUri = resolveImageUrl(p.avatar);
                return (
                  <View key={p.id} style={styles.participantRow}>
                    <View style={styles.participantBubbleWrap}>
                      <ParticipantBubble
                        name={p.name}
                        isCreator={false}
                        imageSource={pAvatarUri ? { uri: pAvatarUri } : profilePlaceholder}
                      />
                    </View>

                    {isCreator && (
                      <View style={styles.approvalButtons}>
                        {p.subscriptionStatus === 'WAITING' && !isStarted && (
                          <>
                            <Pressable
                              style={[styles.approvalBtn, styles.approvalBtnApprove]}
                              onPress={() => handleApprove(p.id, true)}
                            >
                              <HeartIcon weight='bold' size={14} color={colors.white} />
                            </Pressable>
                            <Pressable
                              style={[styles.approvalBtn, styles.approvalBtnReject]}
                              onPress={() => handleApprove(p.id, false)}
                            >
                              <XIcon weight='bold' size={14} color={colors.white} />
                            </Pressable>
                          </>
                        )}
                        {p.subscriptionStatus === 'WAITING' && isStarted && (
                          <>
                            <View style={[styles.approvalBtn, styles.approvalBtnApprove, styles.approvalBtnFaded]}>
                              <HeartIcon weight='bold' size={14} color={colors.white} />
                            </View>
                            <View style={[styles.approvalBtn, styles.approvalBtnReject, styles.approvalBtnFaded]}>
                              <XIcon weight='bold' size={14} color={colors.white} />
                            </View>
                          </>
                        )}
                        {p.subscriptionStatus === 'APPROVED' && (
                          <View style={[styles.approvalBtn, styles.approvalBtnApprove, styles.approvalBtnFaded]}>
                            <HeartIcon weight='bold' size={14} color={colors.white} />
                          </View>
                        )}
                        {p.subscriptionStatus === 'REJECTED' && (
                          <View style={[styles.approvalBtn, styles.approvalBtnReject, styles.approvalBtnFaded]}>
                            <XIcon weight='bold' size={14} color={colors.white} />
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>

          <View style={{ height: actionNode ? 96 : 32 }} />
        </View>
      {/* </FormScreenContainer> */}
      </ScrollView>

      {/* Área de ação fixa no rodapé */}
      {actionNode !== null && (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.actionContainer, { paddingBottom: insets.bottom + 16 }]}>
            {actionNode}
          </View>
        </KeyboardAvoidingView>
      )}
    </Container>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 22,
    paddingHorizontal:20,
    paddingTop:40,
    paddingBottom: 8,
  },
  // ── Scroll ────────────────────────────────────────────────────────────────
  scroll: {
    flex: 1,
  },
  scrollContent: {
    //paddingTop:40,
    paddingBottom: 8,
  },
  // scrollContent: {
  //   paddingTop:40,
  //   paddingBottom: 8,
  // },
  // ── Código de confirmação (criador) ───────────────────────────────────────
  confirmationBox: {
    //marginHorizontal: 16,
    //marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    alignItems: 'center',
    //marginBottom:8,
  },
  confirmationLabel: {
    alignSelf: 'flex-start',
  },
  confirmationCode: {
    fontFamily: 'DMSans-Bold',
    fontSize: 24,
    color: colors.textDisplay,
    letterSpacing: 4,
  },

  // ── Check-in inline (participante) ───────────────────────────────────────
  checkInBox: {
    //marginHorizontal: 16,
    //marginBottom: 16,
    gap: 24,
  },
  checkInBoxButton: {
    //marginBottom:8,
    width:'90%',
    alignSelf:'center'
  },

  // ── Conteúdo geral ────────────────────────────────────────────────────────
  contentPad: {
    //paddingHorizontal: 16,
    //marginTop: 20,
    gap: 12,
  },
  sectionHeader: {
    fontFamily: 'BebasNeue',
    fontSize: 20,
    color: '#191919',
    lineHeight: 24,
  },
  // activityTitle: {
  //   fontFamily: 'BebasNeue',
  //   fontSize: 20,
  //   color: '#191919',
  //   lineHeight: 24,
  // },
  // description: {
  //   color: '#3a4750',
  //   fontSize: 12,
  //   lineHeight: 18,
  // },

  // ── Mapa ──────────────────────────────────────────────────────────────────
  mapContainer: {
    width:'100%',
    minHeight:288,
    borderRadius:8,
    overflow: 'hidden',
    backgroundColor: 'white',
    //marginVertical:20
  },
  map: {
    flex:1
  },

  // ── Participantes ─────────────────────────────────────────────────────────
  participantsLoader: {
    marginTop: 12,
  },
  emptyParticipants: {
    color: colors.textHint,
    marginTop: 4,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantBubbleWrap: {
    flex: 1,
  },
  approvalButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  approvalBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approvalBtnApprove: {
    backgroundColor: colors.brand,
  },
  approvalBtnReject: {
    backgroundColor: colors.danger,
  },
  approvalBtnFaded: {
    opacity: 0.6,
  },

  // ── Área de ação fixa ─────────────────────────────────────────────────────
  actionContainer: {
    //paddingHorizontal: 20,
    width:'80%',
    paddingTop: 12,
    backgroundColor: colors.white,
    alignSelf:'center',
    gap:10
  },
  dangerBtn: {
    height: 48,
    borderRadius: 4,
    backgroundColor: '#e7000b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dangerBtnText: {
    fontFamily: 'DMSans-Bold',
    fontSize: 16,
    color: colors.white,
  },
  endedParticipantBtn: {
    height: 48,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.textHint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  endedParticipantText: {
    fontFamily: 'DMSans-Bold',
    fontSize: 16,
    color: colors.textHint,
  },
});
