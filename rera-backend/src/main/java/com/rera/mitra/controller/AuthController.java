package com.rera.mitra.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.rera.mitra.dto.LoginRequest;
import com.rera.mitra.dto.RegisterRequest;
import com.rera.mitra.dto.UserProfileDTO;
import com.rera.mitra.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

/**
 * REST controller for user registration, login, CSRF token retrieval, and session state.
 * Note: POST /api/auth/logout is handled by Spring Security logout configuration.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(AuthService authService,
                          SecurityContextRepository securityContextRepository) {
        this.authService = authService;
        this.securityContextRepository = securityContextRepository;
    }

    @GetMapping("/csrf")
    public Map<String, String> getCsrfToken(CsrfToken csrfToken) {
        Map<String, String> response = new LinkedHashMap<>();
        response.put("token", csrfToken.getToken());
        response.put("headerName", csrfToken.getHeaderName());
        response.put("parameterName", csrfToken.getParameterName());
        return response;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest registerRequest,
                                                        HttpServletRequest request,
                                                        HttpServletResponse response) {
        UserProfileDTO profile = authService.registerUser(registerRequest);

        Authentication authentication = authService.authenticate(profile.getEmail(), registerRequest.getPassword());
        establishSession(authentication, request, response);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("authenticated", true);
        body.put("message", "Account registered successfully.");
        body.put("user", profile);
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest loginRequest,
                                                     HttpServletRequest request,
                                                     HttpServletResponse response) {
        try {
            Authentication authentication = authService.authenticate(
                    loginRequest.getEmail(),
                    loginRequest.getPassword()
            );
            establishSession(authentication, request, response);

            UserProfileDTO profile = authService.getProfileByEmail(authentication.getName())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User account unavailable."));

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("authenticated", true);
            body.put("message", "Login successful.");
            body.put("user", profile);
            return ResponseEntity.ok(body);
        } catch (DisabledException ex) {
            return buildUnauthorized("Account is inactive.");
        } catch (AuthenticationException ex) {
            return buildUnauthorized("Invalid email or password.");
        }
    }

    @GetMapping("/session")
    public ResponseEntity<Map<String, Object>> getSession() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> body = new LinkedHashMap<>();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            body.put("authenticated", false);
            body.put("user", null);
            return ResponseEntity.ok(body);
        }

        Optional<UserProfileDTO> profile = authService.getProfileByEmail(authentication.getName());
        if (profile.isEmpty()) {
            body.put("authenticated", false);
            body.put("user", null);
            return ResponseEntity.ok(body);
        }

        body.put("authenticated", true);
        body.put("user", profile.get());
        return ResponseEntity.ok(body);
    }

    private void establishSession(Authentication authentication,
                                  HttpServletRequest request,
                                  HttpServletResponse response) {
        request.getSession(true);
        request.changeSessionId();

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
    }

    private ResponseEntity<Map<String, Object>> buildUnauthorized(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("authenticated", false);
        body.put("message", message);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", ex.getStatusCode().value());
        body.put("message", ex.getReason() != null ? ex.getReason() : "Request failed.");
        return ResponseEntity.status(ex.getStatusCode()).body(body);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("message", "Validation failed.");
        body.put("errors", fieldErrors);
        return ResponseEntity.badRequest().body(body);
    }
}
