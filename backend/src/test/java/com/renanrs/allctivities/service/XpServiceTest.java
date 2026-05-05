package com.renanrs.allctivities.service;

import com.renanrs.allctivities.config.XpProperties;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class XpServiceTest {

    @Mock UserRepository userRepository;
    @Mock AchievementService achievementService;
    @Mock XpProperties xpProperties;
    @InjectMocks XpService xpService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(UUID.randomUUID());
        user.setXp(0);
        user.setLevel(0);

        lenient().when(xpProperties.getCheckIn()).thenReturn(50);
        lenient().when(xpProperties.getCreatorCheckIn()).thenReturn(20);
        lenient().when(xpProperties.getConcludeActivity()).thenReturn(50);
        lenient().when(xpProperties.getPerLevel()).thenReturn(100);
    }

    @Test
    @DisplayName("Deve acumular XP sem subir de nível quando o total não atingir o limite")
    void awardCheckIn_belowThreshold_updatesXpWithoutLevelUp() {
        // Arrange
        when(userRepository.save(any())).thenReturn(user);

        // Act
        xpService.awardCheckIn(user); // 0 + 50 = 50 → nível 0

        // Assert
        assertThat(user.getXp()).isEqualTo(50);
        assertThat(user.getLevel()).isEqualTo(0);
        verify(achievementService, never()).checkAndGrant(any(), any());
    }

    @Test
    @DisplayName("Deve subir de nível e conceder achievement FIRST_LEVEL_UP ao cruzar o limite de XP")
    void awardCheckIn_crossesLevelThreshold_incrementsLevelAndGrantsAchievement() {
        // Arrange
        user.setXp(90);
        when(userRepository.save(any())).thenReturn(user);

        // Act
        xpService.awardCheckIn(user); // 90 + 50 = 140 → nível 1

        // Assert
        assertThat(user.getXp()).isEqualTo(140);
        assertThat(user.getLevel()).isEqualTo(1);
        verify(achievementService).checkAndGrant(user, "FIRST_LEVEL_UP");
    }

    @Test
    @DisplayName("Não deve conceder achievement quando o usuário já está no nível alcançado")
    void awardCreatorCheckIn_alreadyAtLevel_noAchievementGrantedAgain() {
        // Arrange
        user.setXp(150);
        user.setLevel(1);
        when(userRepository.save(any())).thenReturn(user);

        // Act
        xpService.awardCreatorCheckIn(user); // 150 + 20 = 170 → ainda nível 1

        // Assert
        assertThat(user.getLevel()).isEqualTo(1);
        verify(achievementService, never()).checkAndGrant(any(), any());
    }
}
