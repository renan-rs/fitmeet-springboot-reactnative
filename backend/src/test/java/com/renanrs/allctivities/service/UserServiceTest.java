package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.request.UpdateUserDTO;
import com.renanrs.allctivities.dto.response.AvatarUrlDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.dto.response.UserDataDTO;
import com.renanrs.allctivities.dto.response.UserPreferencesDTO;
import com.renanrs.allctivities.entity.ActivityType;
import com.renanrs.allctivities.entity.Preference;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.InvalidImageException;
import com.renanrs.allctivities.repository.ActivityTypeRepository;
import com.renanrs.allctivities.repository.PreferenceRepository;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import com.renanrs.allctivities.repository.UserRepository;
import com.renanrs.allctivities.util.ImageValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock UserRepository userRepository;
    @Mock UserAchievementRepository userAchievementRepository;
    @Mock PreferenceRepository preferenceRepository;
    @Mock ActivityTypeRepository activityTypeRepository;
    @Mock S3Service s3Service;
    @Mock AchievementService achievementService;
    @Mock ImageValidator imageValidator;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks UserService userService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(UUID.randomUUID());
        testUser.setName("João");
        testUser.setEmail("joao@test.com");
        testUser.setCpf("12345678901");
        testUser.setPassword("hashed");
        testUser.setXp(0);
        testUser.setLevel(0);
    }

    @Test
    @DisplayName("Deve retornar dados do usuário com lista de achievements")
    void getUser_success_returnsUserData() {
        // Arrange
        when(userAchievementRepository.findByUser(testUser)).thenReturn(List.of());

        // Act
        UserDataDTO result = userService.getUser(testUser);

        // Assert
        assertThat(result.email()).isEqualTo("joao@test.com");
        assertThat(result.achievements()).isEmpty();
    }

    @Test
    @DisplayName("Deve atualizar apenas o nome quando somente o nome é informado")
    void updateData_nameOnly_success() {
        // Arrange
        UpdateUserDTO dto = new UpdateUserDTO("Novo Nome", null, null);
        when(userRepository.save(any())).thenReturn(testUser);
        when(userAchievementRepository.findByUser(testUser)).thenReturn(List.of());

        // Act
        UserDataDTO result = userService.updateData(testUser, dto);

        // Assert
        assertThat(testUser.getName()).isEqualTo("Novo Nome");
        assertThat(result.name()).isEqualTo("Novo Nome");
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao atualizar com e-mail já cadastrado por outro usuário")
    void updateData_emailAlreadyUsed_throwsConflict() {
        // Arrange
        UpdateUserDTO dto = new UpdateUserDTO(null, "outro@test.com", null);
        when(userRepository.existsByEmailAndIdNot("outro@test.com", testUser.getId())).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> userService.updateData(testUser, dto))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    @DisplayName("Deve conceder achievement FIRST_AVATAR ao fazer upload do primeiro avatar")
    void updateAvatar_firstUpload_grantsAchievementAndReturnsUrl() {
        // Arrange
        String defaultUrl = "http://localhost:4566/images/defaults/default-avatar.png";
        testUser.setAvatar(defaultUrl);
        MockMultipartFile file = new MockMultipartFile("avatar", "photo.jpg", "image/jpeg", "data".getBytes());
        when(s3Service.defaultAvatarUrl()).thenReturn(defaultUrl);
        when(s3Service.uploadImage(anyString(), any())).thenReturn("http://localhost:4566/images/avatar-test.jpg");
        when(userRepository.save(any())).thenReturn(testUser);

        // Act
        AvatarUrlDTO result = userService.updateAvatar(testUser, file);

        // Assert
        assertThat(result.avatar()).contains("avatar-test.jpg");
        verify(achievementService).checkAndGrant(testUser, "FIRST_AVATAR");
    }

    @Test
    @DisplayName("Não deve conceder achievement ao fazer upload de avatar não sendo o primeiro")
    void updateAvatar_secondUpload_doesNotGrantAchievement() {
        // Arrange
        testUser.setAvatar("http://localhost:4566/images/avatar-custom.jpg");
        MockMultipartFile file = new MockMultipartFile("avatar", "photo.jpg", "image/jpeg", "data".getBytes());
        when(s3Service.defaultAvatarUrl()).thenReturn("http://localhost:4566/images/defaults/default-avatar.png");
        when(s3Service.uploadImage(anyString(), any())).thenReturn("http://localhost:4566/images/avatar-new.jpg");
        when(userRepository.save(any())).thenReturn(testUser);

        // Act
        userService.updateAvatar(testUser, file);

        // Assert
        verify(achievementService, never()).checkAndGrant(any(), anyString());
    }

    @Test
    @DisplayName("Deve lançar InvalidImageException ao fazer upload de arquivo que não é imagem")
    void updateAvatar_invalidImage_throwsInvalidImageException() {
        // Arrange
        MockMultipartFile file = new MockMultipartFile("avatar", "doc.pdf", "application/pdf", "data".getBytes());
        doThrow(new InvalidImageException()).when(imageValidator).validate(file);

        // Act & Assert
        assertThatThrownBy(() -> userService.updateAvatar(testUser, file))
                .isInstanceOf(InvalidImageException.class);
    }

    @Test
    @DisplayName("Deve retornar lista de preferências mapeadas para DTO")
    void getPreferences_success_returnsMappedList() {
        // Arrange
        ActivityType type = new ActivityType();
        type.setId(UUID.randomUUID());
        type.setName("Esporte");
        type.setDescription("Atividades esportivas");
        type.setImage("sport.png");
        Preference pref = new Preference();
        pref.setId(UUID.randomUUID());
        pref.setUser(testUser);
        pref.setActivityType(type);
        when(preferenceRepository.findByUser(testUser)).thenReturn(List.of(pref));

        // Act
        List<UserPreferencesDTO> result = userService.getPreferences(testUser);

        // Assert
        assertThat(result).hasSize(1);
        assertThat(result.get(0).typeName()).isEqualTo("Esporte");
    }

    @Test
    @DisplayName("Deve remover preferências antigas e salvar as novas")
    void definePreferences_replacesAllAndSavesNew() {
        // Arrange
        UUID typeId = UUID.randomUUID();
        ActivityType type = new ActivityType();
        type.setId(typeId);
        type.setName("Arte");
        type.setDescription("Atividades artísticas");
        type.setImage("art.png");
        when(activityTypeRepository.findById(typeId)).thenReturn(Optional.of(type));
        when(preferenceRepository.saveAll(any())).thenReturn(List.of());

        // Act
        SuccessResponseDTO result = userService.definePreferences(testUser, List.of(typeId));

        // Assert
        verify(preferenceRepository).deleteAllByUser(testUser);
        verify(preferenceRepository).saveAll(any());
        assertThat(result.message()).contains("sucesso");
    }

    @Test
    @DisplayName("Deve definir deletedAt com a data de hoje ao desativar conta")
    void deactivate_setsDeletedAtToday() {
        // Arrange
        when(userRepository.save(any())).thenReturn(testUser);

        // Act
        userService.deactivate(testUser);

        // Assert
        assertThat(testUser.getDeletedAt()).isEqualTo(LocalDate.now());
    }
}
