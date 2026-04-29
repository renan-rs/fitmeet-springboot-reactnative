package com.renanrs.allctivities.dto.response;

import com.renanrs.allctivities.dto.SubscriptionStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record ActivityParticipantDataDTO(
        UUID id,
        UUID userId,
        String name,
        String avatar,
        SubscriptionStatus subscriptionStatus,
        LocalDateTime confirmedAt
) {}
