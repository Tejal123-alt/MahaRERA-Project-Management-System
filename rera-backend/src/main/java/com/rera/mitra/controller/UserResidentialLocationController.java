package com.rera.mitra.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rera.mitra.dto.ResidentialLocationDTO;
import com.rera.mitra.service.UserAccountService;

import jakarta.validation.Valid;

/**
 * REST endpoints for reading and saving the signed-in user's residential location.
 */
@RestController
@RequestMapping("/api/user/residential-location")
public class UserResidentialLocationController {

    private final UserAccountService userAccountService;

    public UserResidentialLocationController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @GetMapping
    public ResponseEntity<ResidentialLocationDTO> fetchResidentialLocation() {
        return ResponseEntity.ok(userAccountService.getResidentialLocation());
    }

    @PutMapping
    public ResponseEntity<ResidentialLocationDTO> saveResidentialLocation(
            @Valid @RequestBody ResidentialLocationDTO body) {
        return ResponseEntity.ok(userAccountService.upsertResidentialLocation(body));
    }
}
