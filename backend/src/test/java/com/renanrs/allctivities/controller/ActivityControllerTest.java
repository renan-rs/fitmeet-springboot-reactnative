package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.SubscriptionStatus;
import com.renanrs.allctivities.dto.request.CheckInDTO;
import com.renanrs.allctivities.dto.request.CreateActivityDTO;
import com.renanrs.allctivities.dto.response.*;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.exception.BusinessException;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.ForbiddenException;
import com.renanrs.allctivities.security.AuthenticatedUser;
import com.renanrs.allctivities.service.ActivityService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ActivityControllerTest {

    @Mock
    private ActivityService activityService;

    @InjectMocks
    private ActivityController activityController;

    private AuthenticatedUser userDetails;
    private UUID activityId;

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
        activityId = UUID.randomUUID();
    }

    @Test
    @DisplayName("Deve retornar 200 com lista de tipos de atividades")
    void getTypes_returns200WithList() {
        // Arrange
        List<ActivityTypeDTO> types = List.of(
                new ActivityTypeDTO(UUID.randomUUID(), "Esporte", "Atividades esportivas", "sport.png"));
        when(activityService.getTypes()).thenReturn(types);

        // Act
        ResponseEntity<List<ActivityTypeDTO>> response = activityController.getTypes();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Esporte", response.getBody().get(0).name());
        verify(activityService).getTypes();
    }

    @Test
    @DisplayName("Deve retornar 200 com dados paginados ao listar atividades")
    void listActivities_returns200WithPaginatedData() {
        // Arrange
        PaginatedActivitiesDTO paginatedResponse = new PaginatedActivitiesDTO(1, 10, 0L, 0L, null, null, List.of());
        when(activityService.listActivities(1, 10, null, null, null, userDetails.user()))
                .thenReturn(paginatedResponse);

        // Act
        ResponseEntity<PaginatedActivitiesDTO> response = activityController.listActivities(
                userDetails, 1, 10, null, null, null);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(activityService).listActivities(1, 10, null, null, null, userDetails.user());
    }

    @Test
    @DisplayName("Deve retornar 201 ao criar atividade com dados válidos")
    void createActivity_returns201WithActivityData() {
        // Arrange
        ActivityResponseDTO activityResponse = buildActivityResponse();
        CreateActivityDTO dto = mock(CreateActivityDTO.class);
        when(activityService.createActivity(dto, userDetails.user())).thenReturn(activityResponse);

        // Act
        ResponseEntity<ActivityResponseDTO> response = activityController.createActivity(userDetails, dto);

        // Assert
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Futebol", response.getBody().title());
        verify(activityService).createActivity(dto, userDetails.user());
    }

    @Test
    @DisplayName("Deve retornar 200 com status APPROVED ao inscrever em atividade pública")
    void subscribe_publicActivity_returns200WithApprovedStatus() {
        // Arrange
        SubscribeToActivityResponseDTO subscribeResponse = new SubscribeToActivityResponseDTO(
                UUID.randomUUID(), SubscriptionStatus.APPROVED, null, activityId, userDetails.user().getId());
        when(activityService.subscribe(activityId, userDetails.user())).thenReturn(subscribeResponse);

        // Act
        ResponseEntity<SubscribeToActivityResponseDTO> response = activityController.subscribe(userDetails, activityId);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(SubscriptionStatus.APPROVED, response.getBody().subscriptionStatus());
        verify(activityService).subscribe(activityId, userDetails.user());
    }

    @Test
    @DisplayName("Deve lançar ConflictException ao tentar se inscrever duas vezes na mesma atividade")
    void subscribe_alreadySubscribed_throwsConflict() {
        // Arrange
        when(activityService.subscribe(activityId, userDetails.user()))
                .thenThrow(new ConflictException("Você já se registrou nesta atividade."));

        // Act & Assert
        assertThrows(ConflictException.class, () -> activityController.subscribe(userDetails, activityId));
    }

    @Test
    @DisplayName("Deve lançar BusinessException ao fazer check-in com código incorreto")
    void checkIn_wrongCode_throwsBusinessException() {
        // Arrange
        CheckInDTO dto = new CheckInDTO("ERRADO");
        when(activityService.checkIn(activityId, dto, userDetails.user()))
                .thenThrow(new BusinessException("Código de confirmação incorreto."));

        // Act & Assert
        assertThrows(BusinessException.class, () -> activityController.checkIn(userDetails, activityId, dto));
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException ao tentar excluir atividade sem ser o criador")
    void deleteActivity_notCreator_throwsForbidden() {
        // Arrange
        when(activityService.deleteActivity(activityId, userDetails.user()))
                .thenThrow(new ForbiddenException("Apenas o criador da atividade pode exclui-la."));

        // Act & Assert
        assertThrows(ForbiddenException.class, () -> activityController.deleteActivity(userDetails, activityId));
    }

    private ActivityResponseDTO buildActivityResponse() {
        return new ActivityResponseDTO(
                activityId, "Futebol", "Partida de futebol no parque",
                "Esporte", "ABC123", 0, "http://img.url/photo.jpg",
                new AddressDTO(-23.5505, -46.6333),
                LocalDateTime.now().plusDays(1), LocalDateTime.now(), null,
                new ActivityCreatorDTO(userDetails.user().getId(), "João", null),
                null, false
        );
    }
}
