package com.renanrs.allctivities.dto.request;

import com.renanrs.allctivities.exception.ErrorMessages;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CheckInDTO(
        @NotBlank @Size(min = 6, max = 6, message = ErrorMessages.CONFIRMATION_CODE_SIZE) String confirmationCode
) {}
