package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.Activity;
import com.renanrs.allctivities.entity.ActivityParticipant;
import com.renanrs.allctivities.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ActivityParticipantRepository extends JpaRepository<ActivityParticipant, UUID> {

    Optional<ActivityParticipant> findByActivityAndUser(Activity activity, User user);

    List<ActivityParticipant> findByActivity(Activity activity);

    boolean existsByActivityAndUser(Activity activity, User user);
}
