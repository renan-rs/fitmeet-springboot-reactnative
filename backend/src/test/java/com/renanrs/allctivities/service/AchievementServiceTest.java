package com.renanrs.allctivities.service;

import com.renanrs.allctivities.entity.Achievement;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import com.renanrs.allctivities.repository.AchievementRepository;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AchievementServiceTest {

    @Mock AchievementRepository achievementRepository;
    @Mock UserAchievementRepository userAchievementRepository;
    @InjectMocks AchievementService achievementService;

    private User user;
    private Achievement achievement;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(UUID.randomUUID());

        achievement = new Achievement();
        achievement.setId(UUID.randomUUID());
        achievement.setName("Primeiro Check-in");
        achievement.setCriterion("FIRST_CHECK_IN");
    }

    @Test
    @DisplayName("Não deve salvar nada quando o critério não existe no banco")
    void checkAndGrant_criterionNotFound_doesNothing() {
        // Arrange
        when(achievementRepository.findByCriterion("UNKNOWN")).thenReturn(Optional.empty());

        // Act
        achievementService.checkAndGrant(user, "UNKNOWN");

        // Assert
        verify(userAchievementRepository, never()).save(any());
    }

    @Test
    @DisplayName("Não deve salvar novamente quando o achievement já foi concedido ao usuário")
    void checkAndGrant_alreadyGranted_doesNothing() {
        // Arrange
        when(achievementRepository.findByCriterion("FIRST_CHECK_IN")).thenReturn(Optional.of(achievement));
        when(userAchievementRepository.existsByUserAndAchievement(user, achievement)).thenReturn(true);

        // Act
        achievementService.checkAndGrant(user, "FIRST_CHECK_IN");

        // Assert
        verify(userAchievementRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve salvar UserAchievement quando o achievement ainda não foi concedido ao usuário")
    void checkAndGrant_newAchievement_savesUserAchievement() {
        // Arrange
        when(achievementRepository.findByCriterion("FIRST_CHECK_IN")).thenReturn(Optional.of(achievement));
        when(userAchievementRepository.existsByUserAndAchievement(user, achievement)).thenReturn(false);

        // Act
        achievementService.checkAndGrant(user, "FIRST_CHECK_IN");

        // Assert
        verify(userAchievementRepository).save(any(UserAchievement.class));
    }
}
