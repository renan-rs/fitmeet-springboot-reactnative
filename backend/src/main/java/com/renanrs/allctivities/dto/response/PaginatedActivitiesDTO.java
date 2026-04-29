package com.renanrs.allctivities.dto.response;

import java.util.List;

public record PaginatedActivitiesDTO(
        Integer page,
        Integer pageSize,
        Long totalActivities,
        Long totalPages,
        Integer previous,
        Integer next,
        List<ActivityResponseDTO> activities
) {}
