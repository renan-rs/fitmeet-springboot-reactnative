package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.request.UpdateUserDTO;
import com.renanrs.allctivities.dto.response.AchievementDTO;
import com.renanrs.allctivities.dto.response.AvatarUrlDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.dto.response.UserDataDTO;
import com.renanrs.allctivities.dto.response.UserPreferencesDTO;
import com.renanrs.allctivities.entity.ActivityType;
import com.renanrs.allctivities.entity.Preference;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.EntityNotFoundException;
import com.renanrs.allctivities.exception.ErrorMessages;
import com.renanrs.allctivities.exception.SuccessMessages;
import com.renanrs.allctivities.repository.ActivityTypeRepository;
import com.renanrs.allctivities.repository.PreferenceRepository;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import com.renanrs.allctivities.repository.UserRepository;
import com.renanrs.allctivities.util.ImageValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final PreferenceRepository preferenceRepository;
    private final ActivityTypeRepository activityTypeRepository;
    private final S3Service s3Service;
    private final AchievementService achievementService;
    private final ImageValidator imageValidator;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserDataDTO getUser(User user) {
        List<AchievementDTO> achievements = mapAchievements(userAchievementRepository.findByUser(user));
        return new UserDataDTO(
                user.getId(), user.getName(), user.getEmail(), user.getCpf(),
                user.getAvatar(), user.getXp(), user.getLevel(), achievements
        );
    }

    public UserDataDTO updateData(User user, UpdateUserDTO dto) {
        if (dto.email() != null) {
            String email = dto.email().trim();
            if (!email.equals(user.getEmail())) {
                if (userRepository.existsByEmailAndIdNot(email, user.getId())) {
                    throw new ConflictException(ErrorMessages.E3);
                }
                user.setEmail(email);
            }
        }
        if (dto.name() != null) user.setName(dto.name().trim());
        if (dto.password() != null) user.setPassword(passwordEncoder.encode(dto.password().trim()));
        userRepository.save(user);
        List<AchievementDTO> achievements = mapAchievements(userAchievementRepository.findByUser(user));
        return new UserDataDTO(user.getId(), user.getName(), user.getEmail(), user.getCpf(),
                user.getAvatar(), user.getXp(), user.getLevel(), achievements);
    }

    public AvatarUrlDTO updateAvatar(User user, MultipartFile file) {
        imageValidator.validate(file);
        boolean isFirstAvatar = s3Service.defaultAvatarUrl().equals(user.getAvatar());
        String fileName = "avatar-" + user.getId() + resolveExtension(file);
        String avatarUrl = s3Service.uploadImage(fileName, file);
        user.setAvatar(avatarUrl);
        userRepository.save(user);
        if (isFirstAvatar) {
            achievementService.checkAndGrant(user, "FIRST_AVATAR");
        }
        return new AvatarUrlDTO(avatarUrl);
    }

    @Transactional(readOnly = true)
    public List<UserPreferencesDTO> getPreferences(User user) {
        return preferenceRepository.findByUser(user).stream()
                .map(p -> new UserPreferencesDTO(
                        p.getActivityType().getId(),
                        p.getActivityType().getName(),
                        p.getActivityType().getDescription()
                ))
                .toList();
    }

    public SuccessResponseDTO definePreferences(User user, List<UUID> typeIds) {
        preferenceRepository.deleteAllByUser(user);
        List<Preference> preferences = typeIds.stream()
                .map(typeId -> {
                    ActivityType type = activityTypeRepository.findById(typeId)
                            .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.TIPO_NAO_ENCONTRADO));
                    Preference pref = new Preference();
                    pref.setUser(user);
                    pref.setActivityType(type);
                    return pref;
                })
                .toList();
        preferenceRepository.saveAll(preferences);
        return new SuccessResponseDTO(SuccessMessages.PREFERENCIAS_DEFINIDAS);
    }

    public SuccessResponseDTO deactivate(User user) {
        user.setDeletedAt(LocalDate.now());
        userRepository.save(user);
        return new SuccessResponseDTO(SuccessMessages.CONTA_DESATIVADA);
    }

    private String resolveExtension(MultipartFile file) {
        return "image/png".equals(file.getContentType()) ? ".png" : ".jpg";
    }

    private List<AchievementDTO> mapAchievements(List<UserAchievement> userAchievements) {
        return userAchievements.stream()
                .map(ua -> new AchievementDTO(
                        ua.getAchievement().getId(),
                        ua.getAchievement().getName(),
                        ua.getAchievement().getCriterion()
                ))
                .toList();
    }
}
