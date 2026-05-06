package com.renanrs.allctivities.service;

import com.renanrs.allctivities.dto.request.CreateUserDTO;
import com.renanrs.allctivities.dto.request.SignInDTO;
import com.renanrs.allctivities.dto.response.AchievementDTO;
import com.renanrs.allctivities.dto.response.AuthDataDTO;
import com.renanrs.allctivities.dto.response.SuccessResponseDTO;
import com.renanrs.allctivities.entity.User;
import com.renanrs.allctivities.entity.UserAchievement;
import com.renanrs.allctivities.exception.ConflictException;
import com.renanrs.allctivities.exception.EntityNotFoundException;
import com.renanrs.allctivities.exception.ErrorMessages;
import com.renanrs.allctivities.exception.ForbiddenException;
import com.renanrs.allctivities.exception.SuccessMessages;
import com.renanrs.allctivities.exception.UnauthorizedException;
import com.renanrs.allctivities.repository.UserAchievementRepository;
import com.renanrs.allctivities.repository.UserRepository;
import com.renanrs.allctivities.service.JwtTokenService;
import com.renanrs.allctivities.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final S3Service s3Service;

    public SuccessResponseDTO register(CreateUserDTO dto) {
        String name = dto.name().trim();
        String email = dto.email().trim();
        String password = dto.password().trim();
        String normalizedCpf = dto.cpf().replaceAll("[^0-9]", "");

        if (userRepository.existsByEmail(email) || userRepository.existsByCpf(normalizedCpf)) {
            throw new ConflictException(ErrorMessages.E3);
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setCpf(normalizedCpf);
        user.setPassword(passwordEncoder.encode(password));
        user.setXp(0);
        user.setLevel(0);
        user.setAvatar(s3Service.defaultAvatarUrl());

        userRepository.save(user);

        return new SuccessResponseDTO(SuccessMessages.USUARIO_CRIADO);
    }

    @Transactional(readOnly = true)
    public AuthDataDTO signIn(SignInDTO dto) {
        User user = userRepository.findByEmail(dto.email().trim())
                .orElseThrow(() -> new EntityNotFoundException(ErrorMessages.E4));

        if (!passwordEncoder.matches(dto.password().trim(), user.getPassword())) {
            throw new UnauthorizedException(ErrorMessages.E5);
        }

        if (user.getDeletedAt() != null) {
            throw new ForbiddenException(ErrorMessages.E6);
        }

        List<AchievementDTO> achievements = mapAchievements(userAchievementRepository.findByUser(user));
        return toAuthDataDTO(user, achievements, jwtTokenService.generateToken(user));
    }

    private AuthDataDTO toAuthDataDTO(User user, List<AchievementDTO> achievements, String token) {
        return new AuthDataDTO(
                user.getId(), user.getName(), user.getEmail(), user.getCpf(),
                user.getAvatar(), user.getXp(), user.getLevel(), achievements, token
        );
    }

    private List<AchievementDTO> mapAchievements(List<UserAchievement> userAchievements) {
        return userAchievements.stream()
                .map(ua -> new AchievementDTO(
                        ua.getAchievement().getId(),
                        ua.getAchievement().getName(),
                        ua.getAchievement().getCriterion()
                ))
                .toList();
    }
}
