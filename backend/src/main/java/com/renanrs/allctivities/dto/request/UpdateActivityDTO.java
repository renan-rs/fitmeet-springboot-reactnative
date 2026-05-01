package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public record UpdateActivityDTO(
        String title,
        String description,
        UUID typeId,
        String address,
        @Schema(type = "string", format = "binary") MultipartFile image,
        String scheduledDate,
        Boolean isPrivate
) {}
