package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.Preference;
import com.renanrs.allctivities.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PreferenceRepository extends JpaRepository<Preference, UUID> {

    List<Preference> findByUser(User user);

    void deleteAllByUser(User user);
}
