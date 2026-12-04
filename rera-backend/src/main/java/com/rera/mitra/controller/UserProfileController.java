package com.rera.mitra.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rera.mitra.dto.UpdateProfileRequest;
import com.rera.mitra.dto.UserProfileDTO;
import com.rera.mitra.service.UserAccountService;

import jakarta.validation.Valid;

/**
 * REST endpoints for reading and updating the signed-in user's profile.
 */
@RestController
@RequestMapping("/api/user/profile")
public class UserProfileController {

    private final UserAccountService userAccountService;

    public UserProfileController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @GetMapping
    public ResponseEntity<UserProfileDTO> fetchProfile() {
        return ResponseEntity.ok(userAccountService.getProfile());
    }

    @PutMapping
    public ResponseEntity<UserProfileDTO> modifyProfile(@Valid @RequestBody UpdateProfileRequest body) {
        return ResponseEntity.ok(userAccountService.updateProfile(body));
    }
}
