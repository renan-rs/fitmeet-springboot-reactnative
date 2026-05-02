package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.SubscriptionStatus;
import com.renanrs.allctivities.dto.request.CheckInDTO;
import com.renanrs.allctivities.dto.request.CreateActivityDTO;
import com.renanrs.allctivities.dto.request.CreateActivityTypeDTO;
import com.renanrs.allctivities.dto.request.ParticipantApprovalDTO;
import com.renanrs.allctivities.dto.request.UpdateActivityDTO;
import com.renanrs.allctivities.dto.response.*;
import com.renanrs.allctivities.entity.*;
import com.renanrs.allctivities.exception.*;
import com.renanrs.allctivities.repository.*;
import com.renanrs.allctivities.util.ConfirmationCodeGenerator;
import com.renanrs.allctivities.util.ImageValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final ActivityParticipantRepository participantRepository;
    private final ActivityTypeRepository activityTypeRepository;
    private final ActivityAddressRepository activityAddressRepository;
    private final PreferenceRepository preferenceRepository;
    private final S3Service s3Service;
    private final AchievementService achievementService;
    private final XpService xpService;
    private final ImageValidator imageValidator;
    private final ConfirmationCodeGenerator codeGenerator;

    @Transactional(readOnly = true)
    public List<ActivityTypeDTO> getTypes() {
        return activityTypeRepository.findAll().stream()
                .map(t -> new ActivityTypeDTO(t.getId(), t.getName(), t.getDescription(), t.getImage()))
                .toList();
    }

    // extra - create ActivityTypes
    public SuccessResponseDTO createActivityType(CreateActivityTypeDTO dto, org.springframework.web.multipart.MultipartFile image) {
        imageValidator.validate(image);
        String fileName = "activity-type-" + UUID.randomUUID() + resolveExtension(image.getContentType());
        String imageUrl = s3Service.uploadImage(fileName, image);

        ActivityType activityType = new ActivityType();
        activityType.setName(dto.name());
        activityType.setDescription(dto.description());
        activityType.setImage(imageUrl);
        activityTypeRepository.save(activityType);

        return new SuccessResponseDTO("Tipo de atividade criado com sucesso.");
    }

    @Transactional(readOnly = true)
    public PaginatedActivitiesDTO listActivities(int page, int pageSize, UUID typeId,
                                                  String orderBy, String order, User viewer) {
        Sort sort = buildSort(orderBy, order);
        Pageable pageable = PageRequest.of(page - 1, pageSize, sort);
        Page<Activity> result;

        if (typeId != null) {
            result = activityRepository
                    .findByDeletedAtIsNullAndCompletedAtIsNullAndActivityType_Id(typeId, pageable);
        } else {
            List<UUID> preferredTypeIds = preferenceRepository.findByUser(viewer).stream()
                    .map(p -> p.getActivityType().getId()).toList();
            result = preferredTypeIds.isEmpty()
                    ? activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull(pageable)
                    : activityRepository.findActiveWithPreferencePriority(preferredTypeIds, pageable);
        }

        return toPaginatedDTO(result, page, pageSize, viewer);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllActivities(UUID typeId, String orderBy, String order, User viewer) {
        Sort sort = buildSort(orderBy, order);
        List<Activity> activities;

        if (typeId != null) {
            activities = activityRepository
                    .findByDeletedAtIsNullAndCompletedAtIsNullAndActivityType_Id(typeId);
        } else {
            List<UUID> preferredTypeIds = preferenceRepository.findByUser(viewer).stream()
                    .map(p -> p.getActivityType().getId()).toList();
            activities = preferredTypeIds.isEmpty()
                    ? activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull()
                    : activityRepository.findAllActiveWithPreferencePriority(preferredTypeIds);
        }

        return activities.stream().map(a -> toActivityResponseDTO(a, viewer)).toList();
    }

    @Transactional(readOnly = true)
    public PaginatedActivitiesDTO listCreatorActivities(int page, int pageSize, User creator) {
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Activity> result = activityRepository.findByCreator(creator, pageable);
        return toPaginatedDTO(result, page, pageSize, creator);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllCreatorActivities(User creator) {
        return activityRepository.findByCreator(creator).stream()
                .map(a -> toActivityResponseDTO(a, creator)).toList();
    }

    @Transactional(readOnly = true)
    public PaginatedActivitiesDTO listParticipantActivities(int page, int pageSize, User user) {
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.ASC, "scheduledDate"));
        Page<Activity> result = activityRepository.findByParticipant(user, pageable);
        return toPaginatedDTO(result, page, pageSize, user);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllParticipantActivities(User user) {
        return activityRepository.findAllByParticipant(user).stream()
                .map(a -> toActivityResponseDTO(a, user)).toList();
    }

    @Transactional(readOnly = true)
    public List<ActivityParticipantDataDTO> getParticipants(UUID activityId) {
        Activity activity = findActive(activityId);
        return participantRepository.findByActivity(activity).stream()
                .map(p -> new ActivityParticipantDataDTO(
                        p.getId(),
                        p.getUser().getId(),
                        p.getUser().getName(),
                        p.getUser().getAvatar(),
                        toStatus(p.getApproved()),
                        p.getConfirmedAt()
                ))
                .toList();
    }

    public ActivityResponseDTO createActivity(CreateActivityDTO dto, User creator) {
        ActivityType type = activityTypeRepository.findById(dto.typeId())
                .orElseThrow(() -> new EntityNotFoundException("Tipo de atividade não encontrado."));

        imageValidator.validate(dto.image());
        double[] coords = parseCoords(dto.address());
        LocalDateTime scheduledDate = parseDate(dto.scheduledDate());

        if (!scheduledDate.isAfter(LocalDateTime.now().plusHours(4))) {
            throw new BusinessException(
                    "A atividade deve ser agendada para pelo menos 4 horas a partir de agora.");
        }

        String fileName = "activity-" + UUID.randomUUID() + resolveExtension(dto.image().getContentType());
        String imageUrl = s3Service.uploadImage(fileName, dto.image());

        Activity activity = new Activity();
        activity.setTitle(dto.title());
        activity.setDescription(dto.description());
        activity.setConfirmationCode(codeGenerator.generate());
        activity.setImage(imageUrl);
        activity.setScheduledDate(scheduledDate);
        activity.setCreatedAt(LocalDateTime.now());
        activity.setIsPrivate(dto.isPrivate());
        activity.setCreator(creator);
        activity.setActivityType(type);
        activity = activityRepository.save(activity);

        ActivityAddress address = new ActivityAddress();
        address.setLatitude(coords[0]);
        address.setLongitude(coords[1]);
        address.setActivity(activity);
        activityAddressRepository.save(address);
        activity.setAddress(address);

        xpService.awardXp(creator, XpService.XP_PER_ACTIVITY_CREATED);
        achievementService.checkAndGrant(creator, "FIRST_ACTIVITY_CREATED");

        return toActivityResponseDTO(activity, creator);
    }

    public SubscribeToActivityResponseDTO subscribe(UUID activityId, User user) {
        Activity activity = findActive(activityId);

        if (activity.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenException("O criador da atividade não pode se inscrever como um participante.");
        }
        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException("Não é possível se inscrever em uma atividade concluída.");
        }
        if (!LocalDateTime.now().isBefore(activity.getScheduledDate())) {
            throw new BusinessException("Não é possível se inscrever em uma atividade que já ocorreu ou está ocorrendo.");
        }
        if (participantRepository.existsByActivityAndUser(activity, user)) {
            throw new ConflictException("Você já se registrou nesta atividade.");
        }

        ActivityParticipant participant = new ActivityParticipant();
        participant.setActivity(activity);
        participant.setUser(user);
        participant.setApproved(Boolean.TRUE.equals(activity.getIsPrivate()) ? null : true);
        participantRepository.save(participant);

        return toSubscribeResponseDTO(participant, activity, user);
    }

    public ActivityResponseDTO updateActivity(UUID activityId, UpdateActivityDTO dto, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException("Apenas o criador da atividade pode editá-la.");
        }

        if (dto.title() != null) activity.setTitle(dto.title());
        if (dto.description() != null) activity.setDescription(dto.description());
        if (dto.isPrivate() != null) activity.setIsPrivate(dto.isPrivate());
        if (dto.scheduledDate() != null) activity.setScheduledDate(parseDate(dto.scheduledDate()));

        if (dto.typeId() != null) {
            ActivityType type = activityTypeRepository.findById(dto.typeId())
                    .orElseThrow(() -> new EntityNotFoundException("Tipo de atividade não encontrado."));
            activity.setActivityType(type);
        }

        if (dto.image() != null && !dto.image().isEmpty()) {
            imageValidator.validate(dto.image());
            String fileName = "activity-" + activityId + resolveExtension(dto.image().getContentType());
            activity.setImage(s3Service.uploadImage(fileName, dto.image()));
        }

        if (dto.address() != null) {
            double[] coords = parseCoords(dto.address());
            ActivityAddress addr = activity.getAddress();
            if (addr == null) {
                addr = new ActivityAddress();
                addr.setActivity(activity);
            }
            addr.setLatitude(coords[0]);
            addr.setLongitude(coords[1]);
            activityAddressRepository.save(addr);
        }

        activityRepository.save(activity);
        return toActivityResponseDTO(activity, requester);
    }

    public SuccessResponseDTO concludeActivity(UUID activityId, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException("Apenas o criador da atividade pode concluí-la.");
        }
        if (LocalDateTime.now().isBefore(activity.getScheduledDate())) {
            throw new BusinessException("Não é possível concluir uma atividade antes da data agendada.");
        }

        activity.setCompletedAt(LocalDateTime.now());
        activityRepository.save(activity);
        achievementService.checkAndGrant(requester, "FIRST_ACTIVITY_CONCLUDED");

        return new SuccessResponseDTO("Atividade concluída com sucesso.");
    }

    public SuccessResponseDTO approveParticipant(UUID activityId, ParticipantApprovalDTO dto, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException("Apenas o criador da atividade pode aprovar ou negar participantes.");
        }

        ActivityParticipant participant = participantRepository.findById(dto.participantId())
                .orElseThrow(() -> new EntityNotFoundException("Participante não encontrado."));

        participant.setApproved(dto.approved());
        participantRepository.save(participant);

        return new SuccessResponseDTO("Participante atualizado com sucesso.");
    }

    public SuccessResponseDTO checkIn(UUID activityId, CheckInDTO dto, User user) {
        Activity activity = findActive(activityId);

        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException("Não é possível confirmar presença em uma atividade concluída.");
        }
        if (LocalDateTime.now().isBefore(activity.getScheduledDate())) {
            throw new BusinessException("O check-in só é permitido a partir da data e hora do evento.");
        }

        ActivityParticipant participant = participantRepository.findByActivityAndUser(activity, user)
                .orElseThrow(() -> new ForbiddenException(
                        "Apenas participantes aprovados na atividade podem fazer check-in."));

        if (!Boolean.TRUE.equals(participant.getApproved())) {
            throw new ForbiddenException("Apenas participantes aprovados na atividade podem fazer check-in.");
        }
        if (participant.getConfirmedAt() != null) {
            throw new ConflictException("Você já confirmou sua participação nesta atividade.");
        }
        if (!activity.getConfirmationCode().equals(dto.confirmationCode())) {
            throw new BusinessException("Código de confirmação incorreto.");
        }

        participant.setConfirmedAt(LocalDateTime.now());
        participantRepository.save(participant);

        xpService.awardXp(user, XpService.XP_PER_CHECK_IN);
        xpService.awardXp(activity.getCreator(), XpService.XP_PER_CHECK_IN);
        achievementService.checkAndGrant(user, "FIRST_CHECK_IN");

        return new SuccessResponseDTO("Check-in realizado com sucesso.");
    }

    public SuccessResponseDTO unsubscribe(UUID activityId, User user) {
        Activity activity = findActive(activityId);

        ActivityParticipant participant = participantRepository.findByActivityAndUser(activity, user)
                .orElseThrow(() -> new BusinessException("Você não se inscreveu nesta atividade."));

        if (participant.getConfirmedAt() != null) {
            throw new ForbiddenException(
                    "Não é possível cancelar a inscrição, pois sua presença já foi confirmada.");
        }

        participantRepository.delete(participant);
        return new SuccessResponseDTO("Inscrição cancelada com sucesso.");
    }

    public SuccessResponseDTO deleteActivity(UUID activityId, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException("Apenas o criador da atividade pode exclui-la.");
        }

        activity.setDeletedAt(LocalDate.now());
        activityRepository.save(activity);
        return new SuccessResponseDTO("Atividade excluída com sucesso.");
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Activity findActive(UUID id) {
        return activityRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new EntityNotFoundException("Atividade não encontrada."));
    }

    private ActivityResponseDTO toActivityResponseDTO(Activity activity, User viewer) {
        String confirmationCode = activity.getCreator().getId().equals(viewer.getId())
                ? activity.getConfirmationCode() : null;

        int participantCount = (int) activity.getParticipants().stream()
                .filter(p -> Boolean.TRUE.equals(p.getApproved())).count();

        AddressDTO address = activity.getAddress() != null
                ? new AddressDTO(activity.getAddress().getLatitude(), activity.getAddress().getLongitude())
                : null;

        ActivityCreatorDTO creator = new ActivityCreatorDTO(
                activity.getCreator().getId(),
                activity.getCreator().getName(),
                activity.getCreator().getAvatar()
        );

        SubscriptionStatus userStatus = activity.getParticipants().stream()
                .filter(p -> p.getUser().getId().equals(viewer.getId()))
                .findFirst()
                .map(p -> toStatus(p.getApproved()))
                .orElse(null);

        return new ActivityResponseDTO(
                activity.getId(), activity.getTitle(), activity.getDescription(),
                activity.getActivityType().getName(), confirmationCode, participantCount,
                activity.getImage(), address, activity.getScheduledDate(),
                activity.getCreatedAt(), activity.getCompletedAt(),
                creator, userStatus, activity.getIsPrivate()
        );
    }

    private PaginatedActivitiesDTO toPaginatedDTO(Page<Activity> result, int page, int pageSize, User viewer) {
        List<ActivityResponseDTO> activities = result.getContent().stream()
                .map(a -> toActivityResponseDTO(a, viewer)).toList();
        return new PaginatedActivitiesDTO(
                page, pageSize, result.getTotalElements(), (long) result.getTotalPages(),
                page > 1 ? page - 1 : null,
                page < result.getTotalPages() ? page + 1 : null,
                activities
        );
    }

    private SubscribeToActivityResponseDTO toSubscribeResponseDTO(ActivityParticipant p,
                                                                   Activity activity, User user) {
        return new SubscribeToActivityResponseDTO(
                p.getId(), toStatus(p.getApproved()), p.getConfirmedAt(),
                activity.getId(), user.getId()
        );
    }

    private SubscriptionStatus toStatus(Boolean approved) {
        if (approved == null) return SubscriptionStatus.WAITING;
        return approved ? SubscriptionStatus.APPROVED : SubscriptionStatus.REJECTED;
    }

    private Sort buildSort(String orderBy, String order) {
        String field = switch (orderBy != null ? orderBy : "") {
            case "createdAt" -> "createdAt";
            case "title" -> "title";
            default -> "scheduledDate";
        };
        Sort.Direction direction = "desc".equalsIgnoreCase(order)
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        return Sort.by(direction, field);
    }

    private double[] parseCoords(String address) {
        try {
            String[] parts = address.split(",");
            if (parts.length != 2) throw new BusinessException("Informe os campos obrigatórios corretamente.");
            return new double[]{Double.parseDouble(parts[0].trim()), Double.parseDouble(parts[1].trim())};
        } catch (NumberFormatException e) {
            throw new BusinessException("Informe os campos obrigatórios corretamente.");
        }
    }

    private LocalDateTime parseDate(String date) {
        try {
            return LocalDateTime.parse(date);
        } catch (DateTimeParseException e) {
            throw new BusinessException("Informe os campos obrigatórios corretamente.");
        }
    }

    private String resolveExtension(String contentType) {
        return "image/png".equals(contentType) ? ".png" : ".jpg";
    }
}
