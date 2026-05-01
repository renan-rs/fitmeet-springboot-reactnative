package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

public record UpdateAvatarDTO(
        @NotNull
        @Schema(type = "string", format = "binary")
        MultipartFile avatar
) {}
