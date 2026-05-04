package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.request.UpdateUserDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.dto.response.UserDataDTO;
import com.renanrs.allctivities.dto.response.UserPreferencesDTO;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.security.AuthenticatedUser;
import com.renanrs.allctivities.service.UserService;
import org.junit.jupiter.api.BeforeEach;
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
class UserControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private AuthenticatedUser userDetails;

    @BeforeEach
    void setUp() {
        User testUser = new User();
        testUser.setId(UUID.randomUUID());
        testUser.setName("João");
        testUser.setEmail("joao@test.com");
        testUser.setCpf("12345678901");
        testUser.setPassword("hashed");
        testUser.setXp(0);
        testUser.setLevel(0);
        userDetails = new AuthenticatedUser(testUser);
    }

    @Test
    @DisplayName("Deve retornar 200 com dados do usuário autenticado")
    void getUser_authenticated_returns200WithUserData() {
        // Arrange
        UserDataDTO dto = new UserDataDTO(userDetails.user().getId(), "João", "joao@test.com",
                "12345678901", null, 0, 0, List.of());
        when(userService.getUser(userDetails.user())).thenReturn(dto);

        // Act
        ResponseEntity<UserDataDTO> response = userController.getUser(userDetails);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("joao@test.com", response.getBody().email());
        verify(userService).getUser(userDetails.user());
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao atualizar com e-mail já cadastrado")
    void updateData_emailConflict_throwsConflict() {
        // Arrange
        UpdateUserDTO dto = new UpdateUserDTO(null, "outro@test.com", null);
        when(userService.updateData(userDetails.user(), dto))
                .thenThrow(new ConflictException("O e-mail ou CPF informado já pertence a outro usuário."));

        // Act & Assert
        assertThrows(ConflictException.class, () -> userController.updateData(userDetails, dto));
    }

    @Test
    @DisplayName("Deve retornar 200 com lista de preferências do usuário")
    void getPreferences_returns200WithList() {
        // Arrange
        List<UserPreferencesDTO> prefs = List.of(
                new UserPreferencesDTO(UUID.randomUUID(), "Esporte", "Atividades esportivas"));
        when(userService.getPreferences(userDetails.user())).thenReturn(prefs);

        // Act
        ResponseEntity<List<UserPreferencesDTO>> response = userController.getPreferences(userDetails);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Esporte", response.getBody().get(0).typeName());
        verify(userService).getPreferences(userDetails.user());
    }

    @Test
    @DisplayName("Deve retornar 200 com mensagem de sucesso ao definir preferências")
    void definePreferences_returns200WithMessage() {
        // Arrange
        List<UUID> typeIds = List.of(UUID.randomUUID());
        when(userService.definePreferences(userDetails.user(), typeIds))
                .thenReturn(new SuccessResponseDTO("Preferências definidas com sucesso."));

        // Act
        ResponseEntity<SuccessResponseDTO> response = userController.definePreferences(userDetails, typeIds);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Preferências definidas com sucesso.", response.getBody().message());
        verify(userService).definePreferences(userDetails.user(), typeIds);
    }

    @Test
    @DisplayName("Deve retornar 200 com mensagem de sucesso ao desativar conta")
    void deactivate_returns200WithMessage() {
        // Arrange
        when(userService.deactivate(userDetails.user()))
                .thenReturn(new SuccessResponseDTO("Conta desativada com sucesso."));

        // Act
        ResponseEntity<SuccessResponseDTO> response = userController.deactivate(userDetails);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Conta desativada com sucesso.", response.getBody().message());
        verify(userService).deactivate(userDetails.user());
    }
}
