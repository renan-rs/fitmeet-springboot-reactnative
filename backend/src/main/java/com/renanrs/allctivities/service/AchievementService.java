package com.renanrs.allctivities.service;

import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import com.renanrs.allctivities.repository.AchievementRepository;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AchievementService {

    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;

    public void checkAndGrant(User user, String criterion) {
        achievementRepository.findByCriterion(criterion).ifPresent(achievement -> {
            if (!userAchievementRepository.existsByUserAndAchievement(user, achievement)) {
                UserAchievement ua = new UserAchievement();
                ua.setUser(user);
                ua.setAchievement(achievement);
                userAchievementRepository.save(ua);
            }
        });
    }
}
