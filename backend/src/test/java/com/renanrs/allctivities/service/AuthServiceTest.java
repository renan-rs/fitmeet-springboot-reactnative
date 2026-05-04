package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.request.CreateUserDTO;
import com.renanrs.allctivities.dto.request.SignInDTO;
import com.renanrs.allctivities.dto.response.AuthDataDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.entity.Achievement;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.EntityNotFoundException;
import com.renanrs.allctivities.exception.ForbiddenException;
import com.renanrs.allctivities.exception.UnauthorizedException;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import com.renanrs.allctivities.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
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
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock UserAchievementRepository userAchievementRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtTokenService jwtTokenService;
    @Mock S3Service s3Service;
    @InjectMocks AuthService authService;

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

    // ── register ──────────────────────────────────────────────────────────────

    @Test
    @DisplayName("Deve retornar mensagem de sucesso ao registrar usuário com dados válidos")
    void register_success_returnsSuccessMessage() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "12345678901", "senha123");
        when(userRepository.existsByEmail("joao@test.com")).thenReturn(false);
        when(userRepository.existsByCpf("12345678901")).thenReturn(false);
        when(passwordEncoder.encode("senha123")).thenReturn("hashed");
        when(s3Service.defaultAvatarUrl()).thenReturn("http://localhost:4566/images/defaults/default-avatar.png");
        when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        // Act
        SuccessResponseDTO result = authService.register(dto);

        // Assert
        assertThat(result.message()).isEqualTo("Usuário criado com sucesso.");
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao registrar com e-mail já cadastrado")
    void register_duplicateEmail_throwsConflict() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "12345678901", "senha123");
        when(userRepository.existsByEmail("joao@test.com")).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> authService.register(dto))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao registrar com CPF já cadastrado")
    void register_duplicateCpf_throwsConflict() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "12345678901", "senha123");
        when(userRepository.existsByEmail("joao@test.com")).thenReturn(false);
        when(userRepository.existsByCpf("12345678901")).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> authService.register(dto))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    @DisplayName("Deve normalizar o CPF removendo formatação antes de salvar")
    void register_cpfWithFormatting_savedWithDigitsOnly() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "529.982.247-25", "senha123");
        when(userRepository.existsByEmail("joao@test.com")).thenReturn(false);
        when(userRepository.existsByCpf("52998224725")).thenReturn(false);
        when(passwordEncoder.encode("senha123")).thenReturn("hashed");
        when(s3Service.defaultAvatarUrl()).thenReturn("http://localhost:4566/images/defaults/default-avatar.png");
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        when(userRepository.save(userCaptor.capture())).thenAnswer(inv -> inv.getArgument(0));

        // Act
        authService.register(dto);

        // Assert
        assertThat(userCaptor.getValue().getCpf()).isEqualTo("52998224725");
    }

    // ── signIn ────────────────────────────────────────────────────────────────

    @Test
    @DisplayName("Deve retornar token e achievements ao fazer login com credenciais válidas")
    void signIn_success_returnsAuthDataWithAchievements() {
        // Arrange
        SignInDTO dto = new SignInDTO("joao@test.com", "senha123");
        Achievement achievement = new Achievement();
        achievement.setId(UUID.randomUUID());
        achievement.setName("Primeiro Check-in");
        achievement.setCriterion("FIRST_CHECK_IN");
        UserAchievement ua = new UserAchievement();
        ua.setId(UUID.randomUUID());
        ua.setUser(testUser);
        ua.setAchievement(achievement);
        when(userRepository.findByEmail("joao@test.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("senha123", "hashed")).thenReturn(true);
        when(userAchievementRepository.findByUser(testUser)).thenReturn(List.of(ua));
        when(jwtTokenService.generateToken(testUser)).thenReturn("jwt-token");

        // Act
        AuthDataDTO result = authService.signIn(dto);

        // Assert
        assertThat(result.token()).isEqualTo("jwt-token");
        assertThat(result.achievements()).hasSize(1);
        assertThat(result.achievements().get(0).criterion()).isEqualTo("FIRST_CHECK_IN");
    }

    @Test
    @DisplayName("Deve lançar EntityNotFoundException ao fazer login com e-mail não cadastrado")
    void signIn_userNotFound_throwsEntityNotFound() {
        // Arrange
        SignInDTO dto = new SignInDTO("ninguem@test.com", "senha123");
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> authService.signIn(dto))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("Usuário não encontrado");
    }

    @Test
    @DisplayName("Deve lançar UnauthorizedException ao fazer login com senha incorreta")
    void signIn_wrongPassword_throwsUnauthorized() {
        // Arrange
        SignInDTO dto = new SignInDTO("joao@test.com", "errada");
        when(userRepository.findByEmail("joao@test.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("errada", "hashed")).thenReturn(false);

        // Act & Assert
        assertThatThrownBy(() -> authService.signIn(dto))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("Senha incorreta");
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao fazer login com conta desativada")
    void signIn_deactivatedAccount_throwsForbidden() {
        // Arrange
        testUser.setDeletedAt(LocalDate.now());
        SignInDTO dto = new SignInDTO("joao@test.com", "senha123");
        when(userRepository.findByEmail("joao@test.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("senha123", "hashed")).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> authService.signIn(dto))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("desativada");
    }
}
