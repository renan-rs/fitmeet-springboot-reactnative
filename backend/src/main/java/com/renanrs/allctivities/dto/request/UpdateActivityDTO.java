package com.renanrs.allctivities.dto.request;

import com.renanrs.allctivities.exception.ErrorMessages;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public record UpdateActivityDTO(
        @NotBlank
        @Size(min = 5, max = 70, message = ErrorMessages.TITLE_SIZE)
        @Schema(description = "Título da atividade", minLength = 5, maxLength = 70)
        String title,

        @NotBlank
        @Size(min = 5, max = 255, message = ErrorMessages.DESCRIPTION_SIZE)
        @Schema(description = "Descrição da atividade", minLength = 5, maxLength = 255)
        String description,

        @NotNull
        @Schema(description = "UUID do tipo de atividade")
        UUID typeId,

        @NotBlank
        @Schema(description = "Coordenadas JSON: {\"latitude\":-27.587681271958154,\"longitude\":-48.53380408838161}")
        String address,

        @NotNull
        @Schema(type = "string", format = "binary", description = "Imagem PNG ou JPG")
        MultipartFile image,

        @NotBlank
        @Schema(description = "Data/hora ISO 8601 com fuso horário. Ex: 2026-05-05T14:00:00Z | 2026-05-05T11:00:00-03:00 | 2026-05-05T14:00:00.000+00:00. Armazenado como UTC.")
        String scheduledDate,

        @NotNull
        @Schema(description = "true = privada (aprovação manual), false = pública")
        Boolean isPrivate
) {}
