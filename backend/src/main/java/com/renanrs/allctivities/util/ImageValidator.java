package com.renanrs.allctivities.util;

import com.renanrs.allctivities.exception.InvalidImageException;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Component
public class ImageValidator {

    private static final List<String> ALLOWED_TYPES = List.of("image/png", "image/jpeg");

    public void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return;
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new InvalidImageException();
        }
    }
}
