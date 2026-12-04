package com.rera.mitra.dto;

import java.time.LocalDate;

/**
 * DTO containing builder-provided vs. RERA-recorded possession date comparison results.
 */
public class DateComparisonDTO {

    private Integer projectId;
    private String projectName;
    private String projectStatus;
    private LocalDate originalProposedCompletion;
    private LocalDate proposedCompletion;
    private LocalDate revisedProposedCompletion;
    private LocalDate actualCompletion;
    private LocalDate officialReraDate;
    private LocalDate builderPossessionDate;
    private Long differenceDays;
    private String comparisonStatus;
    private String comparisonMessage;
    private Boolean reraDateExtended;
    private Long reraExtensionDays;

    public DateComparisonDTO() {
    }

    public DateComparisonDTO(Integer projectId, String projectName, String projectStatus,
                             LocalDate originalProposedCompletion, LocalDate proposedCompletion,
                             LocalDate revisedProposedCompletion, LocalDate actualCompletion,
                             LocalDate officialReraDate, LocalDate builderPossessionDate,
                             Long differenceDays, String comparisonStatus, String comparisonMessage,
                             Boolean reraDateExtended, Long reraExtensionDays) {
        this.projectId = projectId;
        this.projectName = projectName;
        this.projectStatus = projectStatus;
        this.originalProposedCompletion = originalProposedCompletion;
        this.proposedCompletion = proposedCompletion;
        this.revisedProposedCompletion = revisedProposedCompletion;
        this.actualCompletion = actualCompletion;
        this.officialReraDate = officialReraDate;
        this.builderPossessionDate = builderPossessionDate;
        this.differenceDays = differenceDays;
        this.comparisonStatus = comparisonStatus;
        this.comparisonMessage = comparisonMessage;
        this.reraDateExtended = reraDateExtended;
        this.reraExtensionDays = reraExtensionDays;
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

    public String getProjectStatus() {
        return projectStatus;
    }

    public void setProjectStatus(String projectStatus) {
        this.projectStatus = projectStatus;
    }

    public LocalDate getOriginalProposedCompletion() {
        return originalProposedCompletion;
    }

    public void setOriginalProposedCompletion(LocalDate originalProposedCompletion) {
        this.originalProposedCompletion = originalProposedCompletion;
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

    public LocalDate getActualCompletion() {
        return actualCompletion;
    }

    public void setActualCompletion(LocalDate actualCompletion) {
        this.actualCompletion = actualCompletion;
    }

    public LocalDate getOfficialReraDate() {
        return officialReraDate;
    }

    public void setOfficialReraDate(LocalDate officialReraDate) {
        this.officialReraDate = officialReraDate;
    }

    public LocalDate getBuilderPossessionDate() {
        return builderPossessionDate;
    }

    public void setBuilderPossessionDate(LocalDate builderPossessionDate) {
        this.builderPossessionDate = builderPossessionDate;
    }

    public Long getDifferenceDays() {
        return differenceDays;
    }

    public void setDifferenceDays(Long differenceDays) {
        this.differenceDays = differenceDays;
    }

    public String getComparisonStatus() {
        return comparisonStatus;
    }

    public void setComparisonStatus(String comparisonStatus) {
        this.comparisonStatus = comparisonStatus;
    }

    public String getComparisonMessage() {
        return comparisonMessage;
    }

    public void setComparisonMessage(String comparisonMessage) {
        this.comparisonMessage = comparisonMessage;
    }

    public Boolean getReraDateExtended() {
        return reraDateExtended;
    }

    public void setReraDateExtended(Boolean reraDateExtended) {
        this.reraDateExtended = reraDateExtended;
    }

    public Long getReraExtensionDays() {
        return reraExtensionDays;
    }

    public void setReraExtensionDays(Long reraExtensionDays) {
        this.reraExtensionDays = reraExtensionDays;
    }
}
