package com.renanrs.allctivities.dto.request;

import com.renanrs.allctivities.exception.ErrorMessages;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record UpdateUserDTO(
        @Size(min = 3, max = 70, message = ErrorMessages.NAME_SIZE)
        @Schema(description = "Nome completo", minLength = 3, maxLength = 70)
        String name,

        @Email(message = ErrorMessages.EMAIL_INVALID)
        @Size(max = 255, message = ErrorMessages.EMAIL_SIZE)
        @Schema(description = "E-mail do usuário", maxLength = 255)
        String email,

        @Size(min = 6, max = 255, message = ErrorMessages.PASSWORD_SIZE)
        @Schema(description = "Nova senha", minLength = 6, maxLength = 255)
        String password
) {}
