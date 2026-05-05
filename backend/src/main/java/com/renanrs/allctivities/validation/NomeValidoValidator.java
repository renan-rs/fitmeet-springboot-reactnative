package com.renanrs.allctivities.validation;

import com.renanrs.allctivities.exception.ErrorMessages;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

public class NomeValidoValidator implements ConstraintValidator<NomeValido, String> {

    private static final Pattern VALID_CHARS = Pattern.compile("^[\\p{L} .\\-]+$");
    private static final Pattern REPEATED_CHARS = Pattern.compile("(.)\\1\\1",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        // another validation is getting this one
        if (value == null || value.isBlank()) return true;

        if (!VALID_CHARS.matcher(value).matches()) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(ErrorMessages.NAME_INVALID_CHARS)
                    .addConstraintViolation();
            return false;
        }

        if (REPEATED_CHARS.matcher(value).find()) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(ErrorMessages.NAME_REPEATED_CHARS)
                    .addConstraintViolation();
            return false;
        }

        return true;
    }
}
