package com.renanrs.allctivities.dto.response;

import java.util.UUID;

public record UserPreferencesDTO(UUID typeId, String typeName, String typeDescription) {}
