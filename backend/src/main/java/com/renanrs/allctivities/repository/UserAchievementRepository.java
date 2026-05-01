package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.Achievement;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface UserAchievementRepository extends JpaRepository<UserAchievement, UUID> {

    boolean existsByUserAndAchievement(User user, Achievement achievement);

    List<UserAchievement> findByUser(User user);
}
