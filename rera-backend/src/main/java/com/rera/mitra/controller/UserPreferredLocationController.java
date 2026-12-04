package com.rera.mitra.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rera.mitra.dto.PreferredLocationDTO;
import com.rera.mitra.service.UserAccountService;

import jakarta.validation.Valid;

/**
 * REST endpoints for managing the signed-in user's preferred project-search locations.
 */
@RestController
@RequestMapping("/api/user/preferred-locations")
public class UserPreferredLocationController {

    private final UserAccountService userAccountService;

    public UserPreferredLocationController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @GetMapping
    public ResponseEntity<List<PreferredLocationDTO>> listPreferredLocations() {
        return ResponseEntity.ok(userAccountService.getPreferredLocations());
    }

    @PostMapping
    public ResponseEntity<PreferredLocationDTO> createPreferredLocation(
            @Valid @RequestBody PreferredLocationDTO body) {
        PreferredLocationDTO created = userAccountService.addPreferredLocation(body);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PreferredLocationDTO> updatePreferredLocation(
            @PathVariable Integer id,
            @Valid @RequestBody PreferredLocationDTO body) {
        return ResponseEntity.ok(userAccountService.updatePreferredLocation(id, body));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePreferredLocation(@PathVariable Integer id) {
        userAccountService.deletePreferredLocation(id);
        return ResponseEntity.noContent().build();
    }
}
