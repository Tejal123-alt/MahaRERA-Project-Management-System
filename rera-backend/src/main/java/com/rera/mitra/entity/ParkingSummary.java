package com.rera.mitra.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing parking availability and progress in the parking_summary table.
 */
@Entity
@Table(name = "parking_summary")
public class ParkingSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "parking_id")
    private Integer parkingId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "parking_type")
    private String parkingType;

    @Column(name = "proposed_count")
    private Integer proposedCount;

    @Column(name = "booked_count")
    private Integer bookedCount;

    @Column(name = "work_done_percent", precision = 5, scale = 2)
    private BigDecimal workDonePercent;

    public ParkingSummary() {
    }

    public ParkingSummary(Integer parkingId, Integer projectId, String parkingType,
                          Integer proposedCount, Integer bookedCount, BigDecimal workDonePercent) {
        this.parkingId = parkingId;
        this.projectId = projectId;
        this.parkingType = parkingType;
        this.proposedCount = proposedCount;
        this.bookedCount = bookedCount;
        this.workDonePercent = workDonePercent;
    }

    public Integer getParkingId() {
        return parkingId;
    }

    public void setParkingId(Integer parkingId) {
        this.parkingId = parkingId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getParkingType() {
        return parkingType;
    }

    public void setParkingType(String parkingType) {
        this.parkingType = parkingType;
    }

    public Integer getProposedCount() {
        return proposedCount;
    }

    public void setProposedCount(Integer proposedCount) {
        this.proposedCount = proposedCount;
    }

    public Integer getBookedCount() {
        return bookedCount;
    }

    public void setBookedCount(Integer bookedCount) {
        this.bookedCount = bookedCount;
    }

    public BigDecimal getWorkDonePercent() {
        return workDonePercent;
    }

    public void setWorkDonePercent(BigDecimal workDonePercent) {
        this.workDonePercent = workDonePercent;
    }
}
