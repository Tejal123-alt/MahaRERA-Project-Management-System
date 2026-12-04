package com.rera.mitra.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Safe response DTO representing a user's saved project with summary fields.
 */
public class SavedProjectDTO {

    private Integer savedId;
    private Integer projectId;
    private String projectName;
    private String projectType;
    private String projectStatus;
    private LocalDate proposedCompletion;
    private LocalDate revisedProposedCompletion;
    private BigDecimal landAreaSqm;
    private LocalDateTime savedAt;

    public SavedProjectDTO() {
    }

    public SavedProjectDTO(Integer savedId, Integer projectId, String projectName, String projectType,
                           String projectStatus, LocalDate proposedCompletion,
                           LocalDate revisedProposedCompletion, BigDecimal landAreaSqm,
                           LocalDateTime savedAt) {
        this.savedId = savedId;
        this.projectId = projectId;
        this.projectName = projectName;
        this.projectType = projectType;
        this.projectStatus = projectStatus;
        this.proposedCompletion = proposedCompletion;
        this.revisedProposedCompletion = revisedProposedCompletion;
        this.landAreaSqm = landAreaSqm;
        this.savedAt = savedAt;
    }

    public Integer getSavedId() {
        return savedId;
    }

    public void setSavedId(Integer savedId) {
        this.savedId = savedId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getProjectType() {
        return projectType;
    }

    public void setProjectType(String projectType) {
        this.projectType = projectType;
    }

    public String getProjectStatus() {
        return projectStatus;
    }

    public void setProjectStatus(String projectStatus) {
        this.projectStatus = projectStatus;
    }

    public LocalDate getProposedCompletion() {
        return proposedCompletion;
    }

    public void setProposedCompletion(LocalDate proposedCompletion) {
        this.proposedCompletion = proposedCompletion;
    }

    public LocalDate getRevisedProposedCompletion() {
        return revisedProposedCompletion;
    }

    public void setRevisedProposedCompletion(LocalDate revisedProposedCompletion) {
        this.revisedProposedCompletion = revisedProposedCompletion;
    }

    public BigDecimal getLandAreaSqm() {
        return landAreaSqm;
    }

    public void setLandAreaSqm(BigDecimal landAreaSqm) {
        this.landAreaSqm = landAreaSqm;
    }

    public LocalDateTime getSavedAt() {
        return savedAt;
    }

    public void setSavedAt(LocalDateTime savedAt) {
        this.savedAt = savedAt;
    }
}
