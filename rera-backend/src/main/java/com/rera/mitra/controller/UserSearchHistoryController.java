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

import com.rera.mitra.dto.SearchHistoryDTO;
import com.rera.mitra.dto.SearchHistoryRequest;
import com.rera.mitra.service.UserAccountService;

import jakarta.validation.Valid;

/**
 * REST endpoints for reading, recording, and deleting the signed-in user's search history.
 */
@RestController
@RequestMapping("/api/user/search-history")
public class UserSearchHistoryController {

    private final UserAccountService userAccountService;

    public UserSearchHistoryController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @GetMapping
    public ResponseEntity<List<SearchHistoryDTO>> listSearchHistory() {
        return ResponseEntity.ok(userAccountService.getSearchHistory());
    }

    @PostMapping
    public ResponseEntity<SearchHistoryDTO> recordSearchHistory(
            @Valid @RequestBody SearchHistoryRequest body) {
        SearchHistoryDTO created = userAccountService.addSearchHistory(body);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSearchHistoryEntry(@PathVariable Integer id) {
        userAccountService.deleteSearchHistory(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearSearchHistory() {
        userAccountService.clearSearchHistory();
        return ResponseEntity.noContent().build();
    }
}
