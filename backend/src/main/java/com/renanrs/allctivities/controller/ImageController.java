package com.renanrs.allctivities.controller;

import com.renanrs.allctivities.dto.response.ErrorResponseDTO;
import com.renanrs.allctivities.service.S3Service;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/images")
@RequiredArgsConstructor
@Tag(name = "s-3-controller")
public class ImageController {

    private final S3Service s3Service;

    @Operation(summary = "Obter imagem por nome de arquivo")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "OK",
                    content = {
                            @Content(mediaType = MediaType.IMAGE_PNG_VALUE),
                            @Content(mediaType = MediaType.IMAGE_JPEG_VALUE)
                    }),
            @ApiResponse(responseCode = "404", description = "Not Found",
                    content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @GetMapping("/{fileName}")
    public ResponseEntity<byte[]> getImage(@PathVariable String fileName) {
        byte[] data = s3Service.downloadImage(fileName);
        MediaType contentType = fileName.endsWith(".png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(contentType).body(data);
    }
}
