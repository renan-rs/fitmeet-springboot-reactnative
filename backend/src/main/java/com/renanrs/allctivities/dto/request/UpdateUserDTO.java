package com.renanrs.allctivities.dto.request;

import jakarta.validation.constraints.Size;

public record UpdateUserDTO(
        @Size(min = 1) String name,
        @Size(min = 5) String email,
        @Size(min = 6) String password
) {}
