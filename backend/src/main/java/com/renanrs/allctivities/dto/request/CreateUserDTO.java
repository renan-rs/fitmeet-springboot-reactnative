package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CPF;

public record CreateUserDTO(
        @NotBlank String name,
        @NotBlank String email,
        @NotBlank @CPF String cpf,
        @NotBlank @Size(min = 6) String password
) {}
