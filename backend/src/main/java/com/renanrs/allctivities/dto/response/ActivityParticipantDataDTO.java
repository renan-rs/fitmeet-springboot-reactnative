package com.renanrs.allctivities.dto.response;

import com.renanrs.allctivities.dto.SubscriptionStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.UUID;

@Schema(description = "ActivityParticipantDataDTO")
public record ActivityParticipantDataDTO(
        UUID id,
        UUID userId,
        String name,
        String avatar,
        SubscriptionStatus subscriptionStatus,
        LocalDateTime confirmedAt
) {}
