package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.response.AvatarUrlDTO;
import com.renanrs.allctivities.dto.response.ErrorResponseDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.dto.response.UserDataDTO;
import com.renanrs.allctivities.dto.response.UserPreferencesDTO;
import com.renanrs.allctivities.dto.request.UpdateAvatarDTO;
import com.renanrs.allctivities.dto.request.UpdateUserDTO;
import com.renanrs.allctivities.security.AuthenticatedUser;
import com.renanrs.allctivities.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer-key")
@Tag(name = "Usuários")
public class UserController {

    private final UserService userService;

    @Operation(summary = "Buscar dados do usuário", description = "Endpoint para buscar os dados do usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = UserDataDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @GetMapping
    public ResponseEntity<UserDataDTO> getUser(@AuthenticationPrincipal AuthenticatedUser userDetails) {
        return ResponseEntity.ok(userService.getUser(userDetails.user()));
    }

    @Operation(summary = "Editar dados do usuário", description = "Endpoint para editar dados do usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = UserDataDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "409", description = "Conflict",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "E-mail ou CPF já existe",
                                    value = "{\"error\":\"O e-mail ou CPF informado já pertence a outro usuário.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @PutMapping("/update")
    public ResponseEntity<UserDataDTO> updateData(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Valid @RequestBody UpdateUserDTO dto) {
        return ResponseEntity.ok(userService.updateData(userDetails.user(), dto));
    }

    @Operation(summary = "Editar foto de perfil do usuário", description = "Endpoint para atualizar a foto de perfil do usuário logado.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                            schema = @Schema(implementation = UpdateAvatarDTO.class))))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AvatarUrlDTO.class))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Arquivo de imagem inválido",
                                            value = "{\"error\":\"A imagem deve ser um arquivo PNG ou JPG.\"}"),
                                    @ExampleObject(name = "Campos obrigatórios não informados",
                                            value = "{\"error\":\"Informe os campos obrigatórios corretamente.\"}")
                            })),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @PutMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AvatarUrlDTO> updateAvatar(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @RequestPart("avatar") MultipartFile avatar) {
        return ResponseEntity.ok(userService.updateAvatar(userDetails.user(), avatar));
    }

    @Operation(summary = "Buscar interesses do usuário", description = "Endpoint para buscar os interesses do usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = UserPreferencesDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @GetMapping("/preferences")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferences(
            @AuthenticationPrincipal AuthenticatedUser userDetails) {
        return ResponseEntity.ok(userService.getPreferences(userDetails.user()));
    }

    @Operation(summary = "Definir preferências do usuário", description = "Endpoint para definir as preferências do usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Sucesso ao atualizar preferências",
                                    value = "{\"message\":\"Preferências definidas com sucesso.\"}"))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Um ou mais IDs informados são inválidos",
                                            value = "{\"error\":\"Um ou mais IDs informados são inválidos.\"}"),
                                    @ExampleObject(name = "Campos obrigatórios não informados",
                                            value = "{\"error\":\"Informe os campos obrigatórios corretamente.\"}")
                            })),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Tipo de atividade não encontrado",
                                    value = "{\"error\":\"Tipo de atividade não encontrado.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @PostMapping("/preferences/define")
    public ResponseEntity<SuccessResponseDTO> definePreferences(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @RequestBody List<UUID> typeIds) {
        return ResponseEntity.ok(userService.definePreferences(userDetails.user(), typeIds));
    }

    @Operation(summary = "Desativar conta do usuário", description = "Endpoint para desativar a conta do usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Sucesso ao desativar conta",
                                    value = "{\"message\":\"Conta desativada com sucesso.\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"Autenticação necessária.\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"Token de autenticação inválido ou expirado.\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @DeleteMapping("/deactivate")
    public ResponseEntity<SuccessResponseDTO> deactivate(
            @AuthenticationPrincipal AuthenticatedUser userDetails) {
        return ResponseEntity.ok(userService.deactivate(userDetails.user()));
    }
}
