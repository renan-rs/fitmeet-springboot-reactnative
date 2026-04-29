package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateUserDTO(
        @NotBlank String name,
        @NotBlank String email,
        @NotBlank @Size(min = 11) String cpf,
        @NotBlank @Size(min = 6) String password
) {}
