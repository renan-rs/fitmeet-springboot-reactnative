package com.renanrs.allctivities.dto.response;

import com.renanrs.allctivities.dto.SubscriptionStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record ActivityResponseDTO(
        UUID id,
        String title,
        String description,
        String type,
        String confirmationCode,
        Integer participantCount,
        String image,
        AddressDTO address,
        LocalDateTime scheduledDate,
        LocalDateTime createdAt,
        LocalDateTime completedAt,
        ActivityCreatorDTO creator,
        SubscriptionStatus userSubscriptionStatus,
        Boolean isPrivate
) {}
