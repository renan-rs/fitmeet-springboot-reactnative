package com.renanrs.allctivities.dto.response;

import com.renanrs.allctivities.dto.SubscriptionStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record SubscribeToActivityResponseDTO(
        UUID id,
        SubscriptionStatus subscriptionStatus,
        LocalDateTime confirmedAt,
        UUID activityId,
        UUID userId
) {}
