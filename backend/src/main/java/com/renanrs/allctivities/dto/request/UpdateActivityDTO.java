package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public record UpdateActivityDTO(
        @NotBlank String title,
        @NotBlank String description,
        @NotNull UUID typeId,
        @NotBlank String address,
        @NotNull @Schema(type = "string", format = "binary") MultipartFile image,
        @NotBlank String scheduledDate,
        @NotNull Boolean isPrivate
) {}
