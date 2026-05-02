package com.renanrs.allctivities.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Achievement")
public record AchievementDTO(UUID id, String name, String criterion) {}
