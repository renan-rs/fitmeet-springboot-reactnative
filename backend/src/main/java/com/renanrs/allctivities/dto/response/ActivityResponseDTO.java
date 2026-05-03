package com.renanrs.allctivities.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.renanrs.allctivities.dto.SubscriptionStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.UUID;

@Schema(description = "ActivityResponseDTO")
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

        //@JsonInclude(JsonInclude.Include.NON_NULL)
        SubscriptionStatus userSubscriptionStatus,

        Boolean isPrivate
) {}
