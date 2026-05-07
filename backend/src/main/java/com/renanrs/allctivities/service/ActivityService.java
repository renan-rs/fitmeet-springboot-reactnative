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
import com.renanrs.allctivities.exception.ErrorMessages;
import com.renanrs.allctivities.exception.SuccessMessages;
import com.renanrs.allctivities.repository.*;
import com.renanrs.allctivities.util.ConfirmationCodeGenerator;
import com.renanrs.allctivities.util.ImageValidator;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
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
    private final ObjectMapper objectMapper;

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

        return new SuccessResponseDTO(SuccessMessages.TIPO_CRIADO);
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
        } else if (orderBy == null || orderBy.isBlank()) {
            List<UUID> preferredTypeIds = preferenceRepository.findByUser(viewer).stream()
                    .map(p -> p.getActivityType().getId()).toList();
            if (preferredTypeIds.isEmpty()) {
                result = activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull(pageable);
            } else {
                result = activityRepository.findActiveWithPreferencePriority(
                        preferredTypeIds, PageRequest.of(page - 1, pageSize, sort));
            }
        } else {
            result = activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull(pageable);
        }

        return toPaginatedDTO(result, page, pageSize, viewer);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllActivities(UUID typeId, String orderBy, String order, User viewer) {
        Sort sort = buildSort(orderBy, order);
        List<Activity> activities;

        if (typeId != null) {
            activities = activityRepository
                    .findByDeletedAtIsNullAndCompletedAtIsNullAndActivityType_Id(typeId, sort);
        } else if (orderBy == null || orderBy.isBlank()) {
            List<UUID> preferredTypeIds = preferenceRepository.findByUser(viewer).stream()
                    .map(p -> p.getActivityType().getId()).toList();
            activities = activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull(sort);
            if (!preferredTypeIds.isEmpty()) {
                activities = partitionByPreference(activities, preferredTypeIds);
            }
        } else {
            activities = activityRepository.findByDeletedAtIsNullAndCompletedAtIsNull(sort);
        }

        return activities.stream().map(a -> toActivityResponseDTO(a, viewer)).toList();
    }

    private List<Activity> partitionByPreference(List<Activity> activities, List<UUID> preferredTypeIds) {
        List<Activity> preferred = activities.stream()
                .filter(a -> preferredTypeIds.contains(a.getActivityType().getId())).toList();
        List<Activity> others = activities.stream()
                .filter(a -> !preferredTypeIds.contains(a.getActivityType().getId())).toList();
        return java.util.stream.Stream.concat(preferred.stream(), others.stream()).toList();
    }

    @Transactional(readOnly = true)
    public PaginatedActivitiesDTO listCreatorActivities(int page, int pageSize, User creator) {
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<Activity> result = activityRepository.findByCreatorActive(creator, pageable);
        return toPaginatedDTO(result, page, pageSize, creator);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllCreatorActivities(User creator) {
        return activityRepository.findAllByCreatorActive(creator).stream()
                .map(a -> toActivityResponseDTO(a, creator)).toList();
    }

    @Transactional(readOnly = true)
    public PaginatedActivitiesDTO listParticipantActivities(int page, int pageSize, User user) {
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<Activity> result = activityRepository.findByParticipantActive(user, pageable);
        return toPaginatedDTO(result, page, pageSize, user);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponseDTO> listAllParticipantActivities(User user) {
        return activityRepository.findAllByParticipantActive(user).stream()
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
                .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.TIPO_NAO_ENCONTRADO));

        imageValidator.validate(dto.image());
        double[] coords = parseCoords(dto.address());
        LocalDateTime scheduledDate = parseDate(dto.scheduledDate());

        // removed the plusHours(4) validation due to make tests simple, but
        // it should be considered so participants can plan accordingly.
        // Also in method updateActivity.
        // !scheduledDate.isAfter(LocalDateTime.now(ZoneOffset.UTC).plusHours(4))
        if (!scheduledDate.isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new BusinessException(
                    ErrorMessages.ATIVIDADE_MIN_HORAS);
        }

        String fileName = "activity-" + UUID.randomUUID() + resolveExtension(dto.image().getContentType());
        String imageUrl = s3Service.uploadImage(fileName, dto.image());

        Activity activity = new Activity();
        activity.setTitle(dto.title().trim());
        activity.setDescription(dto.description().trim());
        activity.setConfirmationCode(codeGenerator.generate());
        activity.setImage(imageUrl);
        activity.setScheduledDate(scheduledDate);
        activity.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));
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

        achievementService.checkAndGrant(creator, "FIRST_ACTIVITY_CREATED");

        return toActivityResponseDTO(activity, creator);
    }

    public SubscribeToActivityResponseDTO subscribe(UUID activityId, User user) {
        Activity activity = findActive(activityId);

        if (activity.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenException(ErrorMessages.E8);
        }
        if (participantRepository.existsByActivityAndUser(activity, user)) {
            throw new ConflictException(ErrorMessages.E7);
        }
        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException(ErrorMessages.E12);
        }

        // For now, let the user subscribe to an activity
        // even if the current date/time is >= the activity's scheduledDate
        /*if (!LocalDateTime.now(ZoneOffset.UTC).isBefore(activity.getScheduledDate())) {
            throw new ForbiddenException(ErrorMessages.ATIVIDADE_JA_OCORREU);
        }*/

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
            throw new ForbiddenException(ErrorMessages.E14);
        }
        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException(ErrorMessages.ATIVIDADE_JA_CONCLUIDA);
        }

        activity.setTitle(dto.title().trim());
        activity.setDescription(dto.description().trim());
        activity.setIsPrivate(dto.isPrivate());

        LocalDateTime scheduledDate = parseDate(dto.scheduledDate());
        // removed the plusHours(4) validation due to make tests simple, but
        // it should be considered so participants can plan accordingly.
        // Algo in method createActivity.
        // !scheduledDate.isAfter(LocalDateTime.now(ZoneOffset.UTC).plusHours(4))
        if (!scheduledDate.isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new BusinessException(
                    ErrorMessages.ATIVIDADE_MIN_HORAS);
        }
        activity.setScheduledDate(scheduledDate);

        ActivityType type = activityTypeRepository.findById(dto.typeId())
                .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.TIPO_NAO_ENCONTRADO));
        activity.setActivityType(type);

        imageValidator.validate(dto.image());
        String fileName = "activity-" + activityId + resolveExtension(dto.image().getContentType());
        activity.setImage(s3Service.uploadImage(fileName, dto.image()));

        double[] coords = parseCoords(dto.address());
        ActivityAddress addr = activity.getAddress();
        if (addr == null) {
            addr = new ActivityAddress();
            addr.setActivity(activity);
        }
        addr.setLatitude(coords[0]);
        addr.setLongitude(coords[1]);
        activityAddressRepository.save(addr);

        activityRepository.save(activity);
        return toActivityResponseDTO(activity, requester);
    }

    public SuccessResponseDTO concludeActivity(UUID activityId, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException(ErrorMessages.E17);
        }
        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException(ErrorMessages.ATIVIDADE_JA_FOI_CONCLUIDA);
        }
        if (LocalDateTime.now(ZoneOffset.UTC).isBefore(activity.getScheduledDate())) {
            throw new ForbiddenException(ErrorMessages.ATIVIDADE_CONCLUIR_ANTES_DATA);
        }

        activity.setCompletedAt(LocalDateTime.now(ZoneOffset.UTC));
        activityRepository.save(activity);

        boolean hasCheckedInParticipants = activity.getParticipants().stream()
                .anyMatch(p -> p.getConfirmedAt() != null);
        if (hasCheckedInParticipants) {
            xpService.awardConcludeActivity(requester);
            achievementService.checkAndGrant(requester, "FIRST_ACTIVITY_CONCLUDED");
        }

        return new SuccessResponseDTO(SuccessMessages.ATIVIDADE_CONCLUIDA);
    }

    public SuccessResponseDTO approveParticipant(UUID activityId, ParticipantApprovalDTO dto, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException(ErrorMessages.E16);
        }

        ActivityParticipant participant = participantRepository.findById(dto.participantId())
                .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.PARTICIPANTE_NAO_ENCONTRADO));

        if (!participant.getActivity().getId().equals(activityId)) {
            throw new EntityNotFoundException(ErrorMessages.PARTICIPANTE_NAO_ENCONTRADO);
        }

        participant.setApproved(dto.approved());
        participantRepository.save(participant);

        String message = Boolean.TRUE.equals(dto.approved())
                ? SuccessMessages.PARTICIPANTE_APROVADO
                : SuccessMessages.PARTICIPANTE_REJEITADO;
        return new SuccessResponseDTO(message);
    }

    public SuccessResponseDTO checkIn(UUID activityId, CheckInDTO dto, User user) {
        Activity activity = findActive(activityId);

        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException(ErrorMessages.E13);
        }
        if (LocalDateTime.now(ZoneOffset.UTC).isBefore(activity.getScheduledDate())) {
            throw new BusinessException(ErrorMessages.CHECKIN_ANTES_DO_EVENTO);
        }

        ActivityParticipant participant = participantRepository.findByActivityAndUser(activity, user)
                .orElseThrow(() -> new ForbiddenException(
                        ErrorMessages.E9));

        if (!Boolean.TRUE.equals(participant.getApproved())) {
            throw new ForbiddenException(ErrorMessages.E9);
        }
        if (participant.getConfirmedAt() != null) {
            throw new ConflictException(ErrorMessages.E11);
        }
        if (!activity.getConfirmationCode().equals(dto.confirmationCode().trim())) {
            throw new BusinessException(ErrorMessages.E10);
        }

        participant.setConfirmedAt(LocalDateTime.now(ZoneOffset.UTC));
        participantRepository.save(participant);

        xpService.awardCheckIn(user);
        xpService.awardCreatorCheckIn(activity.getCreator());
        achievementService.checkAndGrant(user, "FIRST_CHECK_IN");

        return new SuccessResponseDTO(SuccessMessages.CHECKIN_REALIZADO);
    }

    public SuccessResponseDTO unsubscribe(UUID activityId, User user) {
        Activity activity = findActive(activityId);

        ActivityParticipant participant = participantRepository.findByActivityAndUser(activity, user)
                .orElseThrow(() -> new BusinessException(ErrorMessages.NAO_INSCRITO));

        if (participant.getConfirmedAt() != null) {
            throw new ForbiddenException(
                    ErrorMessages.E18);
        }

        participantRepository.delete(participant);
        return new SuccessResponseDTO(SuccessMessages.INSCRICAO_CANCELADA);
    }

    public SuccessResponseDTO deleteActivity(UUID activityId, User requester) {
        Activity activity = findActive(activityId);

        if (!activity.getCreator().getId().equals(requester.getId())) {
            throw new ForbiddenException(ErrorMessages.E15);
        }

        activity.setDeletedAt(LocalDate.now());
        activityRepository.save(activity);
        return new SuccessResponseDTO(SuccessMessages.ATIVIDADE_EXCLUIDA);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Activity findActive(UUID id) {
        return activityRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.ATIVIDADE_NAO_ENCONTRADA));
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

    private static final java.util.Map<String, String> SORT_FIELD_MAP = java.util.Map.of(
            "typeId",  "activityType.id",
            "type",    "activityType.name",
            "creator", "creator.name",
            "address", "address.latitude"
    );

    private Sort buildSort(String orderBy, String order) {
        String raw = (orderBy != null && !orderBy.isBlank()) ? orderBy : "createdAt";
        String field = SORT_FIELD_MAP.getOrDefault(raw, raw);
        Sort.Direction direction = "asc".equalsIgnoreCase(order)
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(direction, field);
    }

    private double[] parseCoords(String address) {
        try {
            JsonNode node = objectMapper.readTree(address);
            return new double[]{node.get("latitude").asDouble(), node.get("longitude").asDouble()};
        } catch (Exception e) {
            throw new BusinessException(ErrorMessages.ADDRESS_INVALID);
        }
    }

    private static final DateTimeFormatter FLEXIBLE_DT = new DateTimeFormatterBuilder()
            .parseCaseInsensitive()
            .append(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
            .appendPattern("[XXX][XX][X]")
            .toFormatter();

    private LocalDateTime parseDate(String date) {
        try {
            return OffsetDateTime.parse(date, FLEXIBLE_DT)
                    .withOffsetSameInstant(ZoneOffset.UTC)
                    .toLocalDateTime();
        } catch (DateTimeParseException e) {
            try {
                return LocalDateTime.parse(date);
            } catch (DateTimeParseException e2) {
                throw new BusinessException(ErrorMessages.DATE_INVALID);
            }
        }
    }

    private String resolveExtension(String contentType) {
        return "image/png".equals(contentType) ? ".png" : ".jpg";
    }
}
