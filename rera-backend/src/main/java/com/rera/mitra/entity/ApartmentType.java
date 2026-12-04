package com.rera.mitra.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing an apartment unit configuration in the apartment_type table.
 */
@Entity
@Table(name = "apartment_type")
public class ApartmentType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "apartment_type_id")
    private Integer apartmentTypeId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "building_id")
    private Integer buildingId;

    @Column(name = "unit_type")
    private String unitType;

    @Column(name = "carpet_area_sqm", precision = 12, scale = 2)
    private BigDecimal carpetAreaSqm;

    @Column(name = "apartment_count")
    private Integer apartmentCount;

    @Column(name = "booked_apartment_count")
    private Integer bookedApartmentCount;

    public ApartmentType() {
    }

    public ApartmentType(Integer apartmentTypeId, Integer projectId, Integer buildingId, String unitType,
                         BigDecimal carpetAreaSqm, Integer apartmentCount, Integer bookedApartmentCount) {
        this.apartmentTypeId = apartmentTypeId;
        this.projectId = projectId;
        this.buildingId = buildingId;
        this.unitType = unitType;
        this.carpetAreaSqm = carpetAreaSqm;
        this.apartmentCount = apartmentCount;
        this.bookedApartmentCount = bookedApartmentCount;
    }

    public Integer getApartmentTypeId() {
        return apartmentTypeId;
    }

    public void setApartmentTypeId(Integer apartmentTypeId) {
        this.apartmentTypeId = apartmentTypeId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public Integer getBuildingId() {
        return buildingId;
    }

    public void setBuildingId(Integer buildingId) {
        this.buildingId = buildingId;
    }

    public String getUnitType() {
        return unitType;
    }

    public void setUnitType(String unitType) {
        this.unitType = unitType;
    }

    public BigDecimal getCarpetAreaSqm() {
        return carpetAreaSqm;
    }

    public void setCarpetAreaSqm(BigDecimal carpetAreaSqm) {
        this.carpetAreaSqm = carpetAreaSqm;
    }

    public Integer getApartmentCount() {
        return apartmentCount;
    }

    public void setApartmentCount(Integer apartmentCount) {
        this.apartmentCount = apartmentCount;
    }

    public Integer getBookedApartmentCount() {
        return bookedApartmentCount;
    }

    public void setBookedApartmentCount(Integer bookedApartmentCount) {
        this.bookedApartmentCount = bookedApartmentCount;
    }
}
