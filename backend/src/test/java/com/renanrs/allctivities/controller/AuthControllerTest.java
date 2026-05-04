package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.request.CreateUserDTO;
import com.renanrs.allctivities.dto.request.SignInDTO;
import com.renanrs.allctivities.dto.response.AuthDataDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.EntityNotFoundException;
import com.renanrs.allctivities.exception.ForbiddenException;
import com.renanrs.allctivities.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    @Test
    @DisplayName("Deve retornar 201 ao registrar usuário com dados válidos")
    void register_success_returns201() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "12345678901", "senha123");
        when(authService.register(dto)).thenReturn(new SuccessResponseDTO("Usuário criado com sucesso."));

        // Act
        ResponseEntity<SuccessResponseDTO> response = authController.register(dto);

        // Assert
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Usuário criado com sucesso.", response.getBody().message());
        verify(authService).register(dto);
    }

    @Test
    @DisplayName("Deve lançar ConflictException quando e-mail ou CPF já pertence a outro usuário")
    void register_duplicateEmailOrCpf_throwsConflict() {
        // Arrange
        CreateUserDTO dto = new CreateUserDTO("João", "joao@test.com", "12345678901", "senha123");
        when(authService.register(dto)).thenThrow(new ConflictException("O e-mail ou CPF informado já pertence a outro usuário."));

        // Act & Assert
        assertThrows(ConflictException.class, () -> authController.register(dto));
        verify(authService).register(dto);
    }

    @Test
    @DisplayName("Deve retornar 200 com token ao fazer login com credenciais válidas")
    void signIn_validCredentials_returns200WithToken() {
        // Arrange
        SignInDTO dto = new SignInDTO("joao@test.com", "senha123");
        AuthDataDTO authData = new AuthDataDTO(UUID.randomUUID(), "João", "joao@test.com",
                "12345678901", null, 0, 0, List.of(), "jwt-token");
        when(authService.signIn(dto)).thenReturn(authData);

        // Act
        ResponseEntity<AuthDataDTO> response = authController.signIn(dto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("jwt-token", response.getBody().token());
        verify(authService).signIn(dto);
    }

    @Test
    @DisplayName("Deve lançar EntityNotFoundException ao fazer login com usuário inexistente")
    void signIn_userNotFound_throwsEntityNotFound() {
        // Arrange
        SignInDTO dto = new SignInDTO("ninguem@test.com", "senha123");
        when(authService.signIn(dto)).thenThrow(new EntityNotFoundException("Usuário não encontrado."));

        // Act & Assert
        assertThrows(EntityNotFoundException.class, () -> authController.signIn(dto));
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao fazer login com conta desativada")
    void signIn_deactivatedAccount_throwsForbidden() {
        // Arrange
        SignInDTO dto = new SignInDTO("joao@test.com", "senha123");
        when(authService.signIn(dto)).thenThrow(new ForbiddenException("Esta conta foi desativada e não pode ser utilizada."));

        // Act & Assert
        assertThrows(ForbiddenException.class, () -> authController.signIn(dto));
    }
}
