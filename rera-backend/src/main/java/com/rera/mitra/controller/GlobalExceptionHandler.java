package com.rera.mitra.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

/**
 * Centralized JSON error formatter that avoids exposing stack traces or SQL details.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> onStatusException(ResponseStatusException ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("status", ex.getStatusCode().value());
        payload.put("message", ex.getReason() != null ? ex.getReason() : "Request could not be completed.");
        return ResponseEntity.status(ex.getStatusCode()).body(payload);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> onValidationFailure(MethodArgumentNotValidException ex) {
        Map<String, String> fieldMessages = new LinkedHashMap<>();
        for (FieldError err : ex.getBindingResult().getFieldErrors()) {
            fieldMessages.putIfAbsent(err.getField(), err.getDefaultMessage());
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("status", HttpStatus.BAD_REQUEST.value());
        payload.put("message", "Validation failed.");
        payload.put("errors", fieldMessages);
        return ResponseEntity.badRequest().body(payload);
    }

    @ExceptionHandler({ HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class })
    public ResponseEntity<Map<String, Object>> onMalformedInput(Exception ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("status", HttpStatus.BAD_REQUEST.value());
        payload.put("message", "Invalid request format or parameter type.");
        return ResponseEntity.badRequest().body(payload);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> onUnexpectedFailure(Exception ex) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        payload.put("message", "An internal error occurred while processing the request.");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(payload);
    }
}
