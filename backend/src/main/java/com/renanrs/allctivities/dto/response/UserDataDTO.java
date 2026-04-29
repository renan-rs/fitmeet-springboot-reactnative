package com.renanrs.allctivities.dto.response;

import java.util.List;
import java.util.UUID;

public record UserDataDTO(
        UUID id,
        String name,
        String email,
        String cpf,
        String avatar,
        Integer xp,
        Integer level,
        List<AchievementDTO> achievements
) {}
