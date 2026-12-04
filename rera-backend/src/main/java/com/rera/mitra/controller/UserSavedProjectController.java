package com.rera.mitra.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rera.mitra.dto.SavedProjectDTO;
import com.rera.mitra.dto.SavedProjectSyncRequest;
import com.rera.mitra.dto.SavedProjectSyncResponse;
import com.rera.mitra.service.UserAccountService;

import jakarta.validation.Valid;

/**
 * REST endpoints for managing the signed-in user's saved projects and guest sync.
 */
@RestController
@RequestMapping("/api/user/saved-projects")
public class UserSavedProjectController {

    private final UserAccountService userAccountService;

    public UserSavedProjectController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @GetMapping
    public ResponseEntity<List<SavedProjectDTO>> listSavedProjects() {
        return ResponseEntity.ok(userAccountService.getSavedProjects());
    }

    @PostMapping("/{projectId}")
    public ResponseEntity<SavedProjectDTO> saveProject(@PathVariable Integer projectId) {
        SavedProjectDTO saved = userAccountService.saveProject(projectId);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{projectId}")
    public ResponseEntity<Void> removeSavedProject(@PathVariable Integer projectId) {
        userAccountService.removeSavedProject(projectId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/sync")
    public ResponseEntity<SavedProjectSyncResponse> syncSavedProjects(
            @Valid @RequestBody SavedProjectSyncRequest body) {
        return ResponseEntity.ok(userAccountService.syncSavedProjects(body.getProjectIds()));
    }
}
