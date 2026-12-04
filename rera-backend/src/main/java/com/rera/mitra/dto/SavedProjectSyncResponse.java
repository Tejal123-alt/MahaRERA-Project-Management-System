package com.rera.mitra.dto;

import java.util.List;

/**
 * Response DTO summarizing the result of synchronizing guest saved project IDs after login.
 */
public class SavedProjectSyncResponse {

    private int addedCount;
    private int alreadySavedCount;
    private int invalidCount;
    private int totalSavedCount;
    private List<SavedProjectDTO> savedProjects;

    public SavedProjectSyncResponse() {
    }

    public SavedProjectSyncResponse(int addedCount, int alreadySavedCount, int invalidCount,
                                    int totalSavedCount, List<SavedProjectDTO> savedProjects) {
        this.addedCount = addedCount;
        this.alreadySavedCount = alreadySavedCount;
        this.invalidCount = invalidCount;
        this.totalSavedCount = totalSavedCount;
        this.savedProjects = savedProjects;
    }

    public int getAddedCount() {
        return addedCount;
    }

    public void setAddedCount(int addedCount) {
        this.addedCount = addedCount;
    }

    public int getAlreadySavedCount() {
        return alreadySavedCount;
    }

    public void setAlreadySavedCount(int alreadySavedCount) {
        this.alreadySavedCount = alreadySavedCount;
    }

    public int getInvalidCount() {
        return invalidCount;
    }

    public void setInvalidCount(int invalidCount) {
        this.invalidCount = invalidCount;
    }

    public int getTotalSavedCount() {
        return totalSavedCount;
    }

    public void setTotalSavedCount(int totalSavedCount) {
        this.totalSavedCount = totalSavedCount;
    }

    public List<SavedProjectDTO> getSavedProjects() {
        return savedProjects;
    }

    public void setSavedProjects(List<SavedProjectDTO> savedProjects) {
        this.savedProjects = savedProjects;
    }
}
