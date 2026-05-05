package com.renanrs.allctivities.dto.request;

import com.renanrs.allctivities.exception.ErrorMessages;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SignInDTO(
        @NotBlank
        @Email(message = ErrorMessages.EMAIL_INVALID)
        String email,

        @NotBlank
        @Size(min = 6, max = 255, message = ErrorMessages.PASSWORD_SIZE)
        String password
) {}
