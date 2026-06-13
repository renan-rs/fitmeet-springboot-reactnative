import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Image, ScrollView, Pressable, Text,
  ActivityIndicator, Platform, KeyboardAvoidingView,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import {
  CalendarBlankIcon, UserIcon, LockIcon, GlobeIcon,
  CheckIcon, XIcon, CaretLeftIcon,
  CalendarDotsIcon,
  UsersThreeIcon,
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
import { BodyText, SmallText } from '../components/Ui/Typography';
import ParticipantBubble from '../components/Ui/ParticipantBubble';
import { Input } from '../components/Ui/Input';

const activityPlaceholder = require('../assets/images/activity_placeholder.jpg');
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
  const [status, setStatus] = useState(activity.userSubscriptionStatus);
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

  const showCheckInInline = !isCreator && status === 'APPROVED' && isNear && !isEnded && !isCancelled;
  const showCreatorCode = isCreator && isNear && !isEnded && !isCancelled;

  useEffect(() => {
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

  function renderActionArea() {
    if (isCancelled || isEnded) return null;
    if (showCheckInInline) return null;

    if (isCreator) {
      if (isNear) {
        return (
          <ButtonDefault
            title="Finalizar Atividade"
            onPress={handleConclude}
            disabled={actionLoading}
          />
        );
      }
      return (
        <ButtonDefault
          title="Editar atividade"
          onPress={() => Toast.show({ type: 'info', text1: 'Em breve!' })}
        />
      );
    }

    if (status === 'REJECTED') {
      return (
        <View style={styles.dangerBtn}>
          <Text style={styles.dangerBtnText}>Inscrição Negada</Text>
        </View>
      );
    }
    if (isStarted && status !== 'APPROVED') {
      return <ButtonDefault title="Atividade em andamento" disabled />;
    }
    if (status === null) {
      return (
        <ButtonDefault title="Participar" onPress={handleSubscribe} disabled={actionLoading} />
      );
    }
    if (status === 'WAITING') {
      return <ButtonDefault title="Aguardando aprovação" disabled />;
    }
    if (status === 'APPROVED' && !isNear) {
      return (
        <ButtonDefault title="Sair" onPress={handleUnsubscribe} disabled={actionLoading} />
      );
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
    <View style={styles.container}>
      {/* Hero image com botão voltar */}
      <View style={styles.heroContainer}>
        <Image
          source={imageUri ? { uri: imageUri } : activityPlaceholder}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { top: insets.top + 12 }]}
          hitSlop={8}
        >
          <CaretLeftIcon size={22} color={colors.white} />
        </Pressable>
        {/* Meta row: data | privacidade | participantes */}
        <View style={[styles.metaRow, {}]}>
          <View style={styles.metaItem}>
            <CalendarDotsIcon size={15} color={colors.brand} />
            <SmallText>{formattedDate}</SmallText>
          </View>
          <SmallText>|</SmallText>
          <View style={styles.metaItem}>
            {activity.private ? (
              <LockIcon size={15} color={colors.brand} />
            ) : (
              <GlobeIcon size={15} color={colors.brand} />
            )}
            <SmallText>
              {activity.private ? 'Privado' : 'Público'}
            </SmallText>
          </View>
          <SmallText>|</SmallText>
          <View style={styles.metaItem}>
            <UsersThreeIcon size={15} color={colors.brand} />
            <SmallText>{participantCount}</SmallText>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* Código de confirmação — criador, quando isNear */}
        {showCreatorCode && (
          <View style={styles.confirmationBox}>
            <SmallText style={styles.confirmationLabel}>Código de Confirmação</SmallText>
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
            <ButtonDefault
              title="Confirmar Presença"
              onPress={handleCheckIn}
              disabled={checkedIn || !checkInCode.trim() || actionLoading}
            />
          </View>
        )}

        {/* Título e descrição */}
        <View style={styles.contentPad}>
          <Text style={styles.activityTitle}>{activity.title}</Text>
          <BodyText style={styles.description}>{activity.description}</BodyText>
        </View>

        {/* Ponto de encontro */}
        <View style={styles.contentPad}>
          <Text style={styles.sectionHeader}>ponto de encontro</Text>
          <MapView
            style={styles.map}
            scrollEnabled={false}
            zoomEnabled={false}
            initialRegion={{
              latitude: activity.address.latitude,
              longitude: activity.address.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker coordinate={activity.address} />
          </MapView>
        </View>

        {/* Participantes */}
        <View style={styles.contentPad}>
          <Text style={styles.sectionHeader}>Participantes</Text>

          <ParticipantBubble
            name={activity.creator.name}
            isCreator
            imageSource={creatorAvatarUri ? { uri: creatorAvatarUri } : profilePlaceholder}
          />

          {loadingParticipants ? (
            <ActivityIndicator color={colors.brand} style={styles.participantsLoader} />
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

                  {isCreator && activity.private && !isNear && (
                    <View style={styles.approvalButtons}>
                      {p.subscriptionStatus === 'WAITING' && (
                        <>
                          <Pressable
                            style={[styles.approvalBtn, styles.approvalBtnApprove]}
                            onPress={() => handleApprove(p.id, true)}
                          >
                            <CheckIcon size={14} color={colors.white} />
                          </Pressable>
                          <Pressable
                            style={[styles.approvalBtn, styles.approvalBtnReject]}
                            onPress={() => handleApprove(p.id, false)}
                          >
                            <XIcon size={14} color={colors.white} />
                          </Pressable>
                        </>
                      )}
                      {p.subscriptionStatus === 'APPROVED' && (
                        <View style={[styles.approvalBtn, styles.approvalBtnApprove, styles.approvalBtnFaded]}>
                          <CheckIcon size={14} color={colors.white} />
                        </View>
                      )}
                      {p.subscriptionStatus === 'REJECTED' && (
                        <View style={[styles.approvalBtn, styles.approvalBtnReject, styles.approvalBtnFaded]}>
                          <XIcon size={14} color={colors.white} />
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
      </ScrollView>

      {/* Área de ação fixa no rodapé */}
      {actionNode !== null && (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.actionContainer, { paddingBottom: insets.bottom + 16 }]}>
            {actionNode}
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // ── Hero image ────────────────────────────────────────────────────────────
  heroContainer: {
    width: '100%',
    height: 240,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surface,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Scroll ────────────────────────────────────────────────────────────────
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop:40,
    paddingBottom: 8,
  },

  // ── Meta row ──────────────────────────────────────────────────────────────
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    position:'absolute', 
    height:44, 
    bottom:-1, 
    alignSelf:'center', 
    justifyContent:'center', 
    backgroundColor:'white', 
    borderTopLeftRadius:12, 
    borderTopRightRadius:12
  },
  metaItem: {
    flexDirection:'row',
    gap:6
  },
  // ── Código de confirmação (criador) ───────────────────────────────────────
  confirmationBox: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    alignItems: 'center',
  },
  confirmationLabel: {
    color: colors.textBody,
    fontFamily: 'DMSans-SemiBold',
    fontSize: 14,
  },
  confirmationCode: {
    fontFamily: 'DMSans-Bold',
    fontSize: 28,
    color: colors.textDisplay,
    letterSpacing: 4,
  },

  // ── Check-in inline (participante) ───────────────────────────────────────
  checkInBox: {
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },

  // ── Conteúdo geral ────────────────────────────────────────────────────────
  contentPad: {
    paddingHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  sectionHeader: {
    fontFamily: 'BebasNeue',
    fontSize: 20,
    color: '#191919',
    lineHeight: 24,
  },
  activityTitle: {
    fontFamily: 'BebasNeue',
    fontSize: 20,
    color: '#191919',
    lineHeight: 24,
  },
  description: {
    color: '#3a4750',
    fontSize: 12,
    lineHeight: 18,
  },

  // ── Mapa ──────────────────────────────────────────────────────────────────
  map: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    overflow: 'hidden',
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
    backgroundColor: '#E53E3E',
  },
  approvalBtnFaded: {
    opacity: 0.4,
  },

  // ── Área de ação fixa ─────────────────────────────────────────────────────
  actionContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
});
