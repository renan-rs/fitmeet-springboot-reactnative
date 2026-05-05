package com.renanrs.allctivities.dto.request;

import com.renanrs.allctivities.exception.ErrorMessages;
import com.renanrs.allctivities.validation.NomeValido;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CPF;

public record CreateUserDTO(
        @NotBlank
        @Size(min = 3, max = 70, message = ErrorMessages.NAME_SIZE)
        @NomeValido
        @Schema(description = "Nome completo. Permite letras (incluindo acentuadas), espaços, pontos e hifens. Não permite 3 ou mais caracteres iguais seguidos. Ex: 'João Silva', 'Ana-Paula', 'José Jr.'",
                minLength = 3, maxLength = 70)
        String name,

        @NotBlank
        @Email(message = ErrorMessages.EMAIL_INVALID)
        @Size(max = 255, message = ErrorMessages.EMAIL_SIZE)
        @Schema(description = "E-mail do usuário", maxLength = 255)
        String email,

        @NotBlank
        @CPF(message = ErrorMessages.CPF_INVALID)
        @Schema(description = "CPF válido com ou sem pontuação")
        String cpf,

        @NotBlank
        @Size(min = 6, max = 255, message = ErrorMessages.PASSWORD_SIZE)
        @Schema(description = "Senha", minLength = 6, maxLength = 255)
        String password
) {}
