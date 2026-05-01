package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface AchievementRepository extends JpaRepository<Achievement, UUID> {

    Optional<Achievement> findByCriterion(String criterion);
}
