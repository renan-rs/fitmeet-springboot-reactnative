package com.renanrs.allctivities.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "ActivityCreatorDTO")
public record ActivityCreatorDTO(UUID id, String name, String avatar) {}
