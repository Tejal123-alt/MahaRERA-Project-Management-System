package com.rera.mitra.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a building in the building table.
 */
@Entity
@Table(name = "building")
public class Building {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "building_id")
    private Integer buildingId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "building_name")
    private String buildingName;

    @Column(name = "proposed_completion")
    private LocalDate proposedCompletion;

    @Column(name = "basement_count")
    private Integer basementCount;

    @Column(name = "plinth_count")
    private Integer plinthCount;

    @Column(name = "podium_count")
    private Integer podiumCount;

    @Column(name = "super_structure_slab_count")
    private Integer superStructureSlabCount;

    @Column(name = "stilt_count")
    private Integer stiltCount;

    @Column(name = "open_parking_count")
    private Integer openParkingCount;

    @Column(name = "closed_parking_count")
    private Integer closedParkingCount;

    public Building() {
    }

    public Building(Integer buildingId, Integer projectId, String buildingName, LocalDate proposedCompletion,
                    Integer basementCount, Integer plinthCount, Integer podiumCount,
                    Integer superStructureSlabCount, Integer stiltCount, Integer openParkingCount,
                    Integer closedParkingCount) {
        this.buildingId = buildingId;
        this.projectId = projectId;
        this.buildingName = buildingName;
        this.proposedCompletion = proposedCompletion;
        this.basementCount = basementCount;
        this.plinthCount = plinthCount;
        this.podiumCount = podiumCount;
        this.superStructureSlabCount = superStructureSlabCount;
        this.stiltCount = stiltCount;
        this.openParkingCount = openParkingCount;
        this.closedParkingCount = closedParkingCount;
    }

    public Integer getBuildingId() {
        return buildingId;
    }

    public void setBuildingId(Integer buildingId) {
        this.buildingId = buildingId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getBuildingName() {
        return buildingName;
    }

    public void setBuildingName(String buildingName) {
        this.buildingName = buildingName;
    }

    public LocalDate getProposedCompletion() {
        return proposedCompletion;
    }

    public void setProposedCompletion(LocalDate proposedCompletion) {
        this.proposedCompletion = proposedCompletion;
    }

    public Integer getBasementCount() {
        return basementCount;
    }

    public void setBasementCount(Integer basementCount) {
        this.basementCount = basementCount;
    }

    public Integer getPlinthCount() {
        return plinthCount;
    }

    public void setPlinthCount(Integer plinthCount) {
        this.plinthCount = plinthCount;
    }

    public Integer getPodiumCount() {
        return podiumCount;
    }

    public void setPodiumCount(Integer podiumCount) {
        this.podiumCount = podiumCount;
    }

    public Integer getSuperStructureSlabCount() {
        return superStructureSlabCount;
    }

    public void setSuperStructureSlabCount(Integer superStructureSlabCount) {
        this.superStructureSlabCount = superStructureSlabCount;
    }

    public Integer getStiltCount() {
        return stiltCount;
    }

    public void setStiltCount(Integer stiltCount) {
        this.stiltCount = stiltCount;
    }

    public Integer getOpenParkingCount() {
        return openParkingCount;
    }

    public void setOpenParkingCount(Integer openParkingCount) {
        this.openParkingCount = openParkingCount;
    }

    public Integer getClosedParkingCount() {
        return closedParkingCount;
    }

    public void setClosedParkingCount(Integer closedParkingCount) {
        this.closedParkingCount = closedParkingCount;
    }
}
