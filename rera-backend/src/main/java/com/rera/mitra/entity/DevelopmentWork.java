package com.rera.mitra.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a development facility or work item in the development_work table.
 */
@Entity
@Table(name = "development_work")
public class DevelopmentWork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "development_work_id")
    private Integer developmentWorkId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "facility_name", nullable = false)
    private String facilityName;

    @Column(name = "available")
    private Boolean available;

    @Column(name = "completion_percent", precision = 5, scale = 2)
    private BigDecimal completionPercent;

    @Column(name = "details")
    private String details;

    public DevelopmentWork() {
    }

    public DevelopmentWork(Integer developmentWorkId, Integer projectId, String facilityName,
                           Boolean available, BigDecimal completionPercent, String details) {
        this.developmentWorkId = developmentWorkId;
        this.projectId = projectId;
        this.facilityName = facilityName;
        this.available = available;
        this.completionPercent = completionPercent;
        this.details = details;
    }

    public Integer getDevelopmentWorkId() {
        return developmentWorkId;
    }

    public void setDevelopmentWorkId(Integer developmentWorkId) {
        this.developmentWorkId = developmentWorkId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getFacilityName() {
        return facilityName;
    }

    public void setFacilityName(String facilityName) {
        this.facilityName = facilityName;
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }

    public BigDecimal getCompletionPercent() {
        return completionPercent;
    }

    public void setCompletionPercent(BigDecimal completionPercent) {
        this.completionPercent = completionPercent;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}
