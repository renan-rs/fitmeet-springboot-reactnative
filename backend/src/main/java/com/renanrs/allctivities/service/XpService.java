package com.renanrs.allctivities.service;

import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class XpService {

    public static final int XP_PER_CHECK_IN = 50;
    public static final int XP_PER_CREATOR_CHECK_IN = 20;
    public static final int XP_PER_CONCLUDE_ACTIVITY = 50;
    private static final int XP_PER_LEVEL = 100;

    private final UserRepository userRepository;
    private final AchievementService achievementService;

    public void awardXp(User user, int amount) {
        int oldLevel = user.getLevel();
        user.setXp(user.getXp() + amount);
        int newLevel = user.getXp() / XP_PER_LEVEL;
        if (newLevel > oldLevel) {
            user.setLevel(newLevel);
            achievementService.checkAndGrant(user, "FIRST_LEVEL_UP");
        }
        userRepository.save(user);
    }
}
