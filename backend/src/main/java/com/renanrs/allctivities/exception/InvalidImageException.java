package com.renanrs.allctivities.exception;

public class InvalidImageException extends RuntimeException {
    public InvalidImageException() {
        super("A imagem deve ser um arquivo PNG ou JPG.");
    }
}
