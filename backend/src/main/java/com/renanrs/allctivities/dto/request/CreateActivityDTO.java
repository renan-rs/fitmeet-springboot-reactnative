package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Data
public class CreateActivityDTO {
    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotNull
    private UUID typeId;

    @NotBlank
    private String address;

    @NotNull
    @Schema(type = "string", format = "binary")
    private MultipartFile image;

    @NotBlank
    private String scheduledDate;

    @NotNull
    private Boolean isPrivate;
}
