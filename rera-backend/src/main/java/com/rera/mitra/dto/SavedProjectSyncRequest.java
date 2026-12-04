package com.rera.mitra.dto;

import java.util.ArrayList;
import java.util.List;

import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for synchronizing guest localStorage saved project IDs after login.
 */
public class SavedProjectSyncRequest {

    @NotNull(message = "Project IDs list is required.")
    private List<Integer> projectIds = new ArrayList<>();

    public SavedProjectSyncRequest() {
    }

    public List<Integer> getProjectIds() {
        return projectIds;
    }

    public void setProjectIds(List<Integer> projectIds) {
        this.projectIds = projectIds != null ? projectIds : new ArrayList<>();
    }
}
