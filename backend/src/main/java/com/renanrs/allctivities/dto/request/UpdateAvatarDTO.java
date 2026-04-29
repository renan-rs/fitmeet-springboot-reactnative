package com.renanrs.allctivities.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class UpdateAvatarDTO {
    @NotNull
    @Schema(type = "string", format = "binary")
    private MultipartFile avatar;
}
