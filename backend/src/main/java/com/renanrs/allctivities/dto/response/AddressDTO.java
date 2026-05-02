package com.renanrs.allctivities.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "AddressDTO")
public record AddressDTO(Double latitude, Double longitude) {}
