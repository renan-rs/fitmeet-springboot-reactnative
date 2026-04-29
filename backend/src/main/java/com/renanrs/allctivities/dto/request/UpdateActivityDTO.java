package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Data
public class UpdateActivityDTO {
    private String title;
    private String description;
    private UUID typeId;
    private String address;

    @Schema(type = "string", format = "binary")
    private MultipartFile image;

    private String scheduledDate;
    private Boolean isPrivate;
}
