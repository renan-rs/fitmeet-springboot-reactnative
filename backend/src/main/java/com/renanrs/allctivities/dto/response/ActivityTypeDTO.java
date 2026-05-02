package com.renanrs.allctivities.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "ActivityTypeDTO")
public record ActivityTypeDTO(UUID id, String name, String description, String image) {}
