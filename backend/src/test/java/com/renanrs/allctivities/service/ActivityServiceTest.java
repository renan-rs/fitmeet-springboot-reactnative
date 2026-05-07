package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.request.CheckInDTO;
import com.renanrs.allctivities.dto.request.ParticipantApprovalDTO;
import com.renanrs.allctivities.dto.response.SubscribeToActivityResponseDTO;
import com.renanrs.allctivities.entity.*;
import com.renanrs.allctivities.exception.BusinessException;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.ForbiddenException;
import com.renanrs.allctivities.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock ActivityRepository activityRepository;
    @Mock ActivityParticipantRepository participantRepository;
    @Mock AchievementService achievementService;
    @Mock XpService xpService;
    @InjectMocks ActivityService activityService;

    private User creator;
    private User participant;
    private Activity activity;

    @BeforeEach
    void setUp() {
        creator = buildUser("creator@test.com");
        participant = buildUser("participant@test.com");

        ActivityType type = new ActivityType();
        type.setId(UUID.randomUUID());
        type.setName("Esporte");
        type.setDescription("Esportes em geral");
        type.setImage("sport.png");

        activity = new Activity();
        activity.setId(UUID.randomUUID());
        activity.setTitle("Futebol");
        activity.setDescription("Partida de futebol");
        activity.setConfirmationCode("ABC123");
        activity.setImage("http://img.url/futebol.jpg");
        activity.setScheduledDate(LocalDateTime.now().plusDays(1));
        activity.setCreatedAt(LocalDateTime.now());
        activity.setIsPrivate(false);
        activity.setCreator(creator);
        activity.setActivityType(type);
    }

    // ── subscribe ─────────────────────────────────────────────────────────────

    @Test
    @DisplayName("Deve criar participante com status APPROVED ao inscrever em atividade pública")
    void subscribe_publicActivity_createsApprovedParticipant() {
        // Arrange
        activity.setIsPrivate(false);
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.existsByActivityAndUser(activity, participant)).thenReturn(false);
        when(participantRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        // Act
        SubscribeToActivityResponseDTO result = activityService.subscribe(activity.getId(), participant);

        // Assert
        assertThat(result.subscriptionStatus().name()).isEqualTo("APPROVED");
    }

    @Test
    @DisplayName("Deve criar participante com status WAITING ao inscrever em atividade privada")
    void subscribe_privateActivity_createsWaitingParticipant() {
        // Arrange
        activity.setIsPrivate(true);
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.existsByActivityAndUser(activity, participant)).thenReturn(false);
        when(participantRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        // Act
        SubscribeToActivityResponseDTO result = activityService.subscribe(activity.getId(), participant);

        // Assert
        assertThat(result.subscriptionStatus().name()).isEqualTo("WAITING");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao criador tentar se inscrever na própria atividade")
    void subscribe_creatorCannotSubscribe_throwsForbidden() {
        // Arrange
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.subscribe(activity.getId(), creator))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("criador");
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao tentar se inscrever em atividade já inscrita")
    void subscribe_alreadySubscribed_throwsConflict() {
        // Arrange
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.existsByActivityAndUser(activity, participant)).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> activityService.subscribe(activity.getId(), participant))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("já se registrou");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar se inscrever em atividade concluída")
    void subscribe_concludedActivity_throwsForbidden() {
        // Arrange
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.subscribe(activity.getId(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("concluída");
    }

    // Commented test because a validation in ActivityService, subscribe() method, was removed.
    /*
    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar se inscrever em atividade cuja data já passou")
    void subscribe_pastActivity_throwsForbidden() {
        // Arrange
        activity.setScheduledDate(LocalDateTime.now().minusHours(1));
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.existsByActivityAndUser(activity, participant)).thenReturn(false);

        // Act & Assert
        assertThatThrownBy(() -> activityService.subscribe(activity.getId(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("ocorrendo");
    }
    */

    // ── checkIn ───────────────────────────────────────────────────────────────

    @Test
    @DisplayName("Deve registrar check-in, conceder XP ao participante e ao criador, e garantir achievement")
    void checkIn_success_awardsXpAndGrantsAchievement() {
        // Arrange
        activity.setScheduledDate(LocalDateTime.now().minusHours(1));
        ActivityParticipant ap = buildParticipant(true, null);
        CheckInDTO dto = new CheckInDTO("ABC123");
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityAndUser(activity, participant)).thenReturn(Optional.of(ap));
        when(participantRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        // Act
        activityService.checkIn(activity.getId(), dto, participant);

        // Assert
        assertThat(ap.getConfirmedAt()).isNotNull();
        verify(xpService).awardCheckIn(participant);
        verify(xpService).awardCreatorCheckIn(creator);
        verify(achievementService).checkAndGrant(participant, "FIRST_CHECK_IN");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar fazer check-in sem aprovação")
    void checkIn_notApproved_throwsForbidden() {
        // Arrange
        activity.setScheduledDate(LocalDateTime.now().minusHours(1));
        ActivityParticipant ap = buildParticipant(null, null);
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityAndUser(activity, participant)).thenReturn(Optional.of(ap));

        // Act & Assert
        assertThatThrownBy(() -> activityService.checkIn(activity.getId(), new CheckInDTO("ABC123"), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("aprovados");
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao tentar fazer check-in mais de uma vez")
    void checkIn_alreadyCheckedIn_throwsConflict() {
        // Arrange
        activity.setScheduledDate(LocalDateTime.now().minusHours(1));
        ActivityParticipant ap = buildParticipant(true, LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityAndUser(activity, participant)).thenReturn(Optional.of(ap));

        // Act & Assert
        assertThatThrownBy(() -> activityService.checkIn(activity.getId(), new CheckInDTO("ABC123"), participant))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("já confirmou");
    }

    @Test
    @DisplayName("Deve lançar BusinessException ao fazer check-in com código incorreto")
    void checkIn_wrongCode_throwsBusinessException() {
        // Arrange
        activity.setScheduledDate(LocalDateTime.now().minusHours(1));
        ActivityParticipant ap = buildParticipant(true, null);
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityAndUser(activity, participant)).thenReturn(Optional.of(ap));

        // Act & Assert
        assertThatThrownBy(() -> activityService.checkIn(activity.getId(), new CheckInDTO("ERRADO"), participant))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("incorreto");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar fazer check-in em atividade concluída")
    void checkIn_concludedActivity_throwsForbidden() {
        // Arrange
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.checkIn(activity.getId(), new CheckInDTO("ABC123"), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("concluída");
    }

    @Test
    @DisplayName("Deve lançar BusinessException ao tentar fazer check-in antes do horário do evento")
    void checkIn_beforeEventDate_throwsBusinessException() {
        // Arrange
        // scheduledDate já está em plusDays(1) pelo setUp — atividade ainda não aconteceu
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.checkIn(activity.getId(), new CheckInDTO("ABC123"), participant))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("check-in");
    }

    // ── other operations ──────────────────────────────────────────────────────

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar cancelar inscrição após check-in")
    void unsubscribe_alreadyCheckedIn_throwsForbidden() {
        // Arrange
        ActivityParticipant ap = buildParticipant(true, LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityAndUser(activity, participant)).thenReturn(Optional.of(ap));

        // Act & Assert
        assertThatThrownBy(() -> activityService.unsubscribe(activity.getId(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("cancelar");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar editar atividade sem ser o criador")
    void updateActivity_notCreator_throwsForbidden() {
        // Arrange
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.updateActivity(activity.getId(), any(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("criador");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar editar atividade já concluída")
    void updateActivity_alreadyConcluded_throwsForbidden() {
        // Arrange
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.updateActivity(activity.getId(), null, creator))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("concluída");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar concluir atividade sem ser o criador")
    void concludeActivity_notCreator_throwsForbidden() {
        // Arrange
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.concludeActivity(activity.getId(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("criador");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar concluir atividade antes da data agendada")
    void concludeActivity_beforeScheduledDate_throwsForbidden() {
        // Arrange
        // scheduledDate já está em plusDays(1) pelo setUp — atividade ainda não aconteceu
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.concludeActivity(activity.getId(), creator))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("antes");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar concluir atividade que já foi concluída")
    void concludeActivity_alreadyConcluded_throwsForbidden() {
        // Arrange
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.concludeActivity(activity.getId(), creator))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("já foi concluída");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar excluir atividade sem ser o criador")
    void deleteActivity_notCreator_throwsForbidden() {
        // Arrange
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.deleteActivity(activity.getId(), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("criador");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar aprovar participante sem ser o criador")
    void approveParticipant_notCreator_throwsForbidden() {
        // Arrange
        UUID participantId = UUID.randomUUID();
        when(activityRepository.findByIdAndDeletedAtIsNull(activity.getId())).thenReturn(Optional.of(activity));

        // Act & Assert
        assertThatThrownBy(() -> activityService.approveParticipant(
                activity.getId(), new ParticipantApprovalDTO(participantId, true), participant))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("criador");
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private User buildUser(String email) {
        User u = new User();
        u.setId(UUID.randomUUID());
        u.setName("User");
        u.setEmail(email);
        u.setCpf("12345678901");
        u.setPassword("hashed");
        u.setXp(0);
        u.setLevel(0);
        return u;
    }

    private ActivityParticipant buildParticipant(Boolean approved, LocalDateTime confirmedAt) {
        ActivityParticipant ap = new ActivityParticipant();
        ap.setId(UUID.randomUUID());
        ap.setActivity(activity);
        ap.setUser(participant);
        ap.setApproved(approved);
        ap.setConfirmedAt(confirmedAt);
        return ap;
    }
}
