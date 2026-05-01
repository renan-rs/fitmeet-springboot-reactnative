package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.ActivityAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ActivityAddressRepository extends JpaRepository<ActivityAddress, UUID> {
}
