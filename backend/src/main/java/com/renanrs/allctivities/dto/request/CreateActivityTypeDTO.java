package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateActivityTypeDTO(
        @NotBlank String name,
        @NotBlank String description
) {}
