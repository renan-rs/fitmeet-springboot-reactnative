package com.renanrs.allctivities.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "UserPreferencesDTO")
public record UserPreferencesDTO(UUID typeId, String typeName, String typeDescription) {}
