package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.exception.ErrorMessages;
import com.renanrs.allctivities.dto.request.CheckInDTO;
import com.renanrs.allctivities.dto.request.CreateActivityDTO;
import com.renanrs.allctivities.dto.request.CreateActivityTypeDTO;
import com.renanrs.allctivities.dto.request.ParticipantApprovalDTO;
import com.renanrs.allctivities.dto.request.UpdateActivityDTO;
import com.renanrs.allctivities.dto.response.*;
import com.renanrs.allctivities.security.AuthenticatedUser;
import com.renanrs.allctivities.service.ActivityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/activities")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearer-key")
@Tag(name = "Atividades")
public class ActivityController {

    private final ActivityService activityService;

    // ── Types ─────────────────────────────────────────────────────────────────

    @Operation(summary = "Listar tipos de atividades", description = "Endpoint para listar os tipos de atividades disponíveis.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = ActivityTypeDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/types")
    public ResponseEntity<List<ActivityTypeDTO>> getTypes() {
        return ResponseEntity.ok(activityService.getTypes());
    }

    @Hidden
    @PostMapping(value = "/types/new", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<SuccessResponseDTO> createActivityType(
            @Valid @ModelAttribute CreateActivityTypeDTO dto,
            @RequestPart("image") org.springframework.web.multipart.MultipartFile image) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(activityService.createActivityType(dto, image));
    }

    // ── Public listings ───────────────────────────────────────────────────────

    @Operation(summary = "Listar atividades com paginação, filtro por tipo e ordenação",
            description = "Endpoint para listar de forma paginada as atividades registradas. Parâmetros opcionais: type (filtrar por um tipo específico de atividades), orderBy (campo pelo qual ordenar as atividades) e order (“asc” = crescente, “desc” = decrescente).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = PaginatedActivitiesDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping
    public ResponseEntity<PaginatedActivitiesDTO> listActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "Número da página.") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Tamanho da página.") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "Filtrar atividades por tipo.") @RequestParam(required = false) UUID typeId,
            @Parameter(description = "Ordenar atividades por um campo específico: scheduledDate | createdAt | title.",
                schema = @Schema(type = "string", defaultValue = "createdAt"))
                @RequestParam(required = false) String orderBy,
            @Parameter(description = "Ordem das atividades: asc | desc.",
                schema = @Schema(type = "string", defaultValue = "desc"))
                @RequestParam(required = false) String order) {
        return ResponseEntity.ok(activityService.listActivities(page, pageSize, typeId, orderBy, order,
                userDetails.user()));
    }

    @Operation(summary = "Listar todas as atividades com filtro por tipo e ordenação",
            description = "Endpoint para listar todas as atividades registradas. Parâmetros opcionais: type (filtrar por um tipo específico de atividades), orderBy (campo pelo qual ordenar as atividades) e order (“asc” = crescente, “desc” = decrescente).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = ActivityResponseDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/all")
    public ResponseEntity<List<ActivityResponseDTO>> listAllActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "Filtrar atividades por tipo.") @RequestParam(required = false) UUID typeId,
            @Parameter(description = "Ordenar as atividades por um campo específico: scheduledDate | createdAt | title.",
                schema = @Schema(type = "string", defaultValue = "createdAt")) @RequestParam(required = false) String orderBy,
            @Parameter(description = "Ordem das atividades: asc | desc.",
                schema = @Schema(type = "string", defaultValue = "desc")) @RequestParam(required = false) String order) {
        return ResponseEntity.ok(activityService.listAllActivities(typeId, orderBy, order,
                userDetails.user()));
    }

    // ── Creator listings ──────────────────────────────────────────────────────

    @Operation(summary = "Buscar atividades criadas pelo usuário",
            description = "Endpoint para listar de forma paginada as atividades criadas pelo usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = PaginatedActivitiesDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/user/creator")
    public ResponseEntity<PaginatedActivitiesDTO> listCreatorActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "Número da página.") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Tamanho da página.") @RequestParam(defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(activityService.listCreatorActivities(page, pageSize,
                userDetails.user()));
    }

    @Operation(summary = "Buscar todas as atividades criadas pelo usuário",
            description = "Endpoint para listar todas as atividades criadas pelo usuário logado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = ActivityResponseDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/user/creator/all")
    public ResponseEntity<List<ActivityResponseDTO>> listAllCreatorActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails) {
        return ResponseEntity.ok(activityService.listAllCreatorActivities(userDetails.user()));
    }

    // ── Participant listings ───────────────────────────────────────────────────

    @Operation(summary = "Buscar atividades em que o usuário se inscreveu",
            description = "Endpoint para listar de forma paginada as atividades em que o usuário logado se inscreveu.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = PaginatedActivitiesDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/user/participant")
    public ResponseEntity<PaginatedActivitiesDTO> listParticipantActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "Número da página.") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Tamanho da página.") @RequestParam(defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(activityService.listParticipantActivities(page, pageSize,
                userDetails.user()));
    }

    @Operation(summary = "Buscar todas as atividades em que o usuário se inscreveu",
            description = "Endpoint para listar todas as atividades em que o usuário logado se inscreveu.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = ActivityResponseDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/user/participant/all")
    public ResponseEntity<List<ActivityResponseDTO>> listAllParticipantActivities(
            @AuthenticationPrincipal AuthenticatedUser userDetails) {
        return ResponseEntity.ok(activityService.listAllParticipantActivities(userDetails.user()));
    }

    // ── Participants ──────────────────────────────────────────────────────────

    @Operation(summary = "Buscar participantes de uma atividade",
            description = "Endpoint para buscar os participantes de uma atividade específica.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array = @ArraySchema(schema = @Schema(implementation = ActivityParticipantDataDTO.class)))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @GetMapping("/{id}/participants")
    public ResponseEntity<List<ActivityParticipantDataDTO>> getParticipants(
            @Parameter(description = "ID da atividade") @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.getParticipants(id));
    }

    // ── CRUD ──────────────────────────────────────────────────────────────────

    @Operation(summary = "Criar uma atividade", description = "Endpoint para criar uma atividade.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                            schema = @Schema(implementation = CreateActivityDTO.class))))
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Created",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ActivityResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Campos obrigatórios não informados",
                                            value = "{\"error\":\"" + ErrorMessages.E1 + "\"}"),
                                    @ExampleObject(name = "Arquivo de imagem inválido",
                                            value = "{\"error\":\"" + ErrorMessages.E2 + "\"}"),
                                    @ExampleObject(name = "Data inválida",
                                            value = "{\"error\":\"" + ErrorMessages.DATE_INVALID + "\"}"),
                                    @ExampleObject(name = "Endereço inválido",
                                            value = "{\"error\":\"" + ErrorMessages.ADDRESS_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"))),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Tipo de atividade não encontrado",
                                    value = "{\"error\":\"" + ErrorMessages.TIPO_NAO_ENCONTRADO + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PostMapping(value = "/new", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ActivityResponseDTO> createActivity(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Valid @ModelAttribute CreateActivityDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(activityService.createActivity(dto, userDetails.user()));
    }

    @Operation(summary = "Inscrever usuário logado em uma atividade", description = "Endpoint para inscrever o usuário logado em uma atividade.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SubscribeToActivityResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Criador não pode ser participante",
                                            value = "{\"error\":\"" + ErrorMessages.E8 + "\"}"),
                                    @ExampleObject(name = "Não pode se inscrever em atividade concluída",
                                            value = "{\"error\":\"" + ErrorMessages.E12 + "\"}"),
                                    @ExampleObject(name = "Não pode se inscrever em atividade que já ocorreu ou está ocorrendo",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_JA_OCORREU + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "409", description = "Conflict",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Já se registrou",
                                    value = "{\"error\":\"" + ErrorMessages.E7 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PostMapping("/{id}/subscribe")
    public ResponseEntity<SubscribeToActivityResponseDTO> subscribe(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade em que o usuário deseja se inscrever.") @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.subscribe(id, userDetails.user()));
    }

    @Operation(summary = "Editar uma atividade existente", description = "Endpoint para editar uma atividade existente.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                            schema = @Schema(implementation = UpdateActivityDTO.class))))
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ActivityResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Campos obrigatórios não informados",
                                            value = "{\"error\":\"" + ErrorMessages.E1 + "\"}"),
                                    @ExampleObject(name = "Arquivo de imagem inválido",
                                            value = "{\"error\":\"" + ErrorMessages.E2 + "\"}"),
                                    @ExampleObject(name = "Data inválida",
                                            value = "{\"error\":\"" + ErrorMessages.DATE_INVALID + "\"}"),
                                    @ExampleObject(name = "Endereço inválido",
                                            value = "{\"error\":\"" + ErrorMessages.ADDRESS_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Permissão insuficiente",
                                            value = "{\"error\":\"" + ErrorMessages.E14 + "\"}"),
                                    @ExampleObject(name = "Atividade já concluída",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_JA_CONCLUIDA + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Atividade não encontrada",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"),
                                    @ExampleObject(name = "Tipo de atividade não encontrado",
                                            value = "{\"error\":\"" + ErrorMessages.TIPO_NAO_ENCONTRADO + "\"}")
                            })),
            @ApiResponse(responseCode = "409", description = "Conflict",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Já se registrou",
                                    value = "{\"error\":\"" + ErrorMessages.E7 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PutMapping(value = "/{id}/update", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ActivityResponseDTO> updateActivity(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade a ser editada.") @PathVariable UUID id,
            @Valid @ModelAttribute UpdateActivityDTO dto) {
        return ResponseEntity.ok(activityService.updateActivity(id, dto, userDetails.user()));
    }

    @Operation(summary = "Concluir uma atividade", description = "Endpoint para concluir uma atividade.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Sucesso ao concluir atividade",
                                    value = "{\"message\":\"Atividade concluída com sucesso.\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Permissão insuficiente",
                                            value = "{\"error\":\"" + ErrorMessages.E17 + "\"}"),
                                    @ExampleObject(name = "Atividade não pode ser concluída antes da data agendada",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_CONCLUIR_ANTES_DATA + "\"}"),
                                    @ExampleObject(name = "Atividade já foi concluída",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_JA_FOI_CONCLUIDA + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PutMapping("/{id}/conclude")
    public ResponseEntity<SuccessResponseDTO> concludeActivity(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade a ser concluída.") @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.concludeActivity(id, userDetails.user()));
    }

    @Operation(summary = "Aprovar ou negar inscrição de participante em atividade privada",
            description = "Endpoint para aprovar ou negar inscrição de participante em atividade privada.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Solicitação aprovada",
                                            value = "{\"message\":\"Solicitação de participação aprovada com sucesso.\"}"),
                                    @ExampleObject(name = "Solicitação rejeitada",
                                            value = "{\"message\":\"Solicitação de participação rejeitada com sucesso.\"}")
                            })),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Campos obrigatórios não informados",
                                    value = "{\"error\":\"" + ErrorMessages.E1 + "\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Permissão insuficiente",
                                            value = "{\"error\":\"" + ErrorMessages.E16 + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Atividade não encontrada",
                                            value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"),
                                    @ExampleObject(name = "Participante não encontrado",
                                            value = "{\"error\":\"" + ErrorMessages.PARTICIPANTE_NAO_ENCONTRADO + "\"}")
                            })),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PutMapping("/{id}/approve")
    public ResponseEntity<SuccessResponseDTO> approveParticipant(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade.") @PathVariable UUID id,
            @Valid @RequestBody ParticipantApprovalDTO dto) {
        return ResponseEntity.ok(activityService.approveParticipant(id, dto, userDetails.user()));
    }

    @Operation(summary = "Fazer check-in em uma atividade usando código de confirmação",
            description = "Endpoint para fazer check-in em uma atividade utilizando o código de confirmação.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Participação confirmada",
                                    value = "{\"message\":\"Participação confirmada com sucesso.\"}"))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Campos obrigatórios não informados",
                                            value = "{\"error\":\"" + ErrorMessages.E1 + "\"}"),
                                    @ExampleObject(name = "Código de confirmação incorreto",
                                            value = "{\"error\":\"" + ErrorMessages.E10 + "\"}")
                            })),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Apenas aprovados podem fazer check-in",
                                            value = "{\"error\":\"" + ErrorMessages.E9 + "\"}"),
                                    @ExampleObject(name = "Atividade concluída",
                                            value = "{\"error\":\"" + ErrorMessages.E13 + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "409", description = "Conflict",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Participação já confirmada",
                                    value = "{\"error\":\"" + ErrorMessages.E11 + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @PutMapping("/{id}/check-in")
    public ResponseEntity<SuccessResponseDTO> checkIn(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade em que o usuário deseja fazer check-in.") @PathVariable UUID id,
            @Valid @RequestBody CheckInDTO dto) {
        return ResponseEntity.ok(activityService.checkIn(id, dto, userDetails.user()));
    }

    @Operation(summary = "Cancelar inscrição do usuário em uma atividade",
            description = "Endpoint para cancelar a inscrição do usuário logado em uma atividade.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Participação cancelada",
                                    value = "{\"message\":\"Participação cancelada com sucesso.\"}"))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Usuário não se inscreveu na atividade",
                                    value = "{\"error\":\"" + ErrorMessages.NAO_INSCRITO + "\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Não pode cancelar inscrição pois presença já foi confirmada",
                                            value = "{\"error\":\"" + ErrorMessages.E18 + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @DeleteMapping("/{id}/unsubscribe")
    public ResponseEntity<SuccessResponseDTO> unsubscribe(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade da qual o usuário deseja cancelar sua inscrição.") @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.unsubscribe(id, userDetails.user()));
    }

    @Operation(summary = "Excluir uma atividade existente", description = "Endpoint para excluir uma atividade existente.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade excluída",
                                    value = "{\"message\":\"Atividade excluída com sucesso.\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Requisição não-autenticada",
                                            value = "{\"error\":\"" + ErrorMessages.E19 + "\"}"),
                                    @ExampleObject(name = "Token JWT inválido ou expirado",
                                            value = "{\"error\":\"" + ErrorMessages.TOKEN_INVALID + "\"}")
                            })),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = {
                                    @ExampleObject(name = "Conta desativada",
                                            value = "{\"error\":\"" + ErrorMessages.E6 + "\"}"),
                                    @ExampleObject(name = "Permissão insuficiente",
                                            value = "{\"error\":\"" + ErrorMessages.E15 + "\"}")
                            })),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Atividade não encontrada",
                                    value = "{\"error\":\"" + ErrorMessages.ATIVIDADE_NAO_ENCONTRADA + "\"}"))),
            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"" + ErrorMessages.E500 + "\"}")))
    })
    @DeleteMapping("/{id}/delete")
    public ResponseEntity<SuccessResponseDTO> deleteActivity(
            @AuthenticationPrincipal AuthenticatedUser userDetails,
            @Parameter(description = "ID da atividade a ser excluída.") @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.deleteActivity(id, userDetails.user()));
    }

}
