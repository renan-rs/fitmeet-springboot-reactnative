package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SignInDTO(
        @NotBlank String email,
        @NotBlank @Size(min = 6) String password
) {}
