package com.renanrs.allctivities.exception;

import com.renanrs.allctivities.dto.response.ErrorResponseDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MultipartException;

import java.util.List;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponseDTO> handleBusiness(BusinessException ex) {
        //log.warn("[BusinessException] {}", ex.getMessage(), ex);
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(InvalidImageException.class)
    public ResponseEntity<ErrorResponseDTO> handleInvalidImage(InvalidImageException ex) {
        //log.warn("[InvalidImageException] {}", ex.getMessage(), ex);
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErrorResponseDTO> handleNotFound(EntityNotFoundException ex) {
        //log.warn("[EntityNotFoundException] {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ErrorResponseDTO> handleConflict(ConflictException ex) {
        //log.warn("[ConflictException] {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponseDTO> handleForbidden(ForbiddenException ex) {
        //log.warn("[ForbiddenException] {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponseDTO> handleUnauthorized(UnauthorizedException ex) {
        //log.warn("[UnauthorizedException] {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResponseDTO(ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleValidation(MethodArgumentNotValidException ex) {
        List<FieldError> errors = ex.getBindingResult().getFieldErrors();
        errors.forEach(e -> log.warn("[Validation] field='{}' code='{}' message='{}'", e.getField(), e.getCode(), e.getDefaultMessage()));

        boolean hasMandatoryViolation = errors.stream()
                .anyMatch(e -> {
                    String code = e.getCode();
                    return "NotBlank".equals(code) || "NotNull".equals(code)
                            || (code != null && code.startsWith("typeMismatch"));
                });

        if (hasMandatoryViolation) {
            return ResponseEntity.badRequest().body(new ErrorResponseDTO(ErrorMessages.E1));
        }

        String message = errors.stream()
                .findFirst()
                .map(FieldError::getDefaultMessage)
                .orElse(ErrorMessages.E1);

        return ResponseEntity.badRequest().body(new ErrorResponseDTO(message));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponseDTO> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        //log.warn("[MethodArgumentTypeMismatchException] param='{}' value='{}'", ex.getName(), ex.getValue());
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ErrorMessages.INVALID_PATH_ID));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponseDTO> handleUnreadable(HttpMessageNotReadableException ex) {
        //log.warn("[HttpMessageNotReadableException] {}", ex.getMessage(), ex);
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ErrorMessages.E1));
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponseDTO> handleMissingParam(MissingServletRequestParameterException ex) {
        //log.warn("[MissingServletRequestParameterException] {}", ex.getMessage(), ex);
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ErrorMessages.E1));
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ErrorResponseDTO> handleMultipart(MultipartException ex) {
        //log.warn("[MultipartException] {}", ex.getMessage(), ex);
        return ResponseEntity.badRequest().body(new ErrorResponseDTO(ErrorMessages.E1));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleGeneral(Exception ex) {
        //log.error("[Exception] {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResponseDTO(ErrorMessages.E500));
    }
}
