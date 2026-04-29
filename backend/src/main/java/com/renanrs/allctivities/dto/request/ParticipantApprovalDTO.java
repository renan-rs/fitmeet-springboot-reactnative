package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ParticipantApprovalDTO(
        @NotNull UUID participantId,
        @NotNull Boolean approved
) {}
