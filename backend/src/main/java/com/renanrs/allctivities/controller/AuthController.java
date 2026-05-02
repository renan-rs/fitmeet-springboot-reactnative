package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.request.CreateUserDTO;
import com.renanrs.allctivities.dto.request.SignInDTO;
import com.renanrs.allctivities.dto.response.AuthDataDTO;
import com.renanrs.allctivities.dto.response.ErrorResponseDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação")
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Cadastro de usuário", description = "Endpoint para cadastrar um novo usuário.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Usuário cadastrado com sucesso",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = SuccessResponseDTO.class),
                            examples = @ExampleObject(name = "Sucesso ao criar usuário",
                                    value = "{\"message\":\"Usuário criado com sucesso.\"}"))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Campos obrigatórios não informados",
                                    value = "{\"error\":\"Informe os campos obrigatórios corretamente.\"}"))),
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
    @PostMapping("/register")
    public ResponseEntity<SuccessResponseDTO> register(@Valid @RequestBody CreateUserDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(dto));
    }

    @Operation(summary = "Login de usuário", description = "Endpoint para realizar login com e-mail e senha.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AuthDataDTO.class))),
            @ApiResponse(responseCode = "400", description = "Bad Request",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Campos obrigatórios não informados",
                                    value = "{\"error\":\"Informe os campos obrigatórios corretamente.\"}"))),
            @ApiResponse(responseCode = "401", description = "Unauthorized",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Senha incorreta",
                                    value = "{\"error\":\"Senha incorreta.\"}"))),
            @ApiResponse(responseCode = "403", description = "Forbidden",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Conta desativada",
                                    value = "{\"error\":\"Esta conta foi desativada e não pode ser utilizada.\"}"))),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Usuário não encontrado",
                                    value = "{\"error\":\"Usuário não encontrado.\"}"))),

            @ApiResponse(responseCode = "500", description = "Internal Server Error",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class),
                            examples = @ExampleObject(name = "Erro inesperado",
                                    value = "{\"error\":\"Erro inesperado.\"}")))
    })
    @PostMapping("/sign-in")
    public ResponseEntity<AuthDataDTO> signIn(@Valid @RequestBody SignInDTO dto) {
        return ResponseEntity.ok(authService.signIn(dto));
    }
}
