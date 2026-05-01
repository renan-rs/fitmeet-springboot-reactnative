package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.ActivityType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ActivityTypeRepository extends JpaRepository<ActivityType, UUID> {
}
