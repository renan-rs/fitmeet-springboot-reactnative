package com.renanrs.allctivities.service;

import com.renanrs.allctivities.config.XpProperties;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class XpService {

    private final UserRepository userRepository;
    private final AchievementService achievementService;
    private final XpProperties xpProperties;

    public void awardCheckIn(User user) {
        awardXp(user, xpProperties.getCheckIn());
    }

    public void awardCreatorCheckIn(User user) {
        awardXp(user, xpProperties.getCreatorCheckIn());
    }

    public void awardConcludeActivity(User user) {
        awardXp(user, xpProperties.getConcludeActivity());
    }

    private void awardXp(User user, int amount) {
        int oldLevel = user.getLevel();
        user.setXp(user.getXp() + amount);
        int newLevel = user.getXp() / xpProperties.getPerLevel();
        if (newLevel > oldLevel) {
            user.setLevel(newLevel);
            achievementService.checkAndGrant(user, "FIRST_LEVEL_UP");
        }
        userRepository.save(user);
    }
}
