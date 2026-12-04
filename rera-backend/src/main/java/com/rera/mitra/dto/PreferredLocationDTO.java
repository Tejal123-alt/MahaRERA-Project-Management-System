package com.rera.mitra.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTO representing a user's preferred project-search location.
 */
public class PreferredLocationDTO {

    private Integer preferredLocationId;

    @Size(max = 100, message = "State must not exceed 100 characters.")
    private String state;

    @Size(max = 100, message = "District must not exceed 100 characters.")
    private String district;

    @Size(max = 100, message = "City must not exceed 100 characters.")
    private String city;

    @Size(max = 150, message = "Locality must not exceed 150 characters.")
    private String locality;

    @Pattern(regexp = "^$|^\\d{6}$", message = "PIN code must be a valid 6-digit number.")
    private String pincode;

    private Integer preferredRadiusKm;

    private LocalDateTime createdAt;

    public PreferredLocationDTO() {
    }

    public PreferredLocationDTO(Integer preferredLocationId, String state, String district,
                                String city, String locality, String pincode, LocalDateTime createdAt) {
        this.preferredLocationId = preferredLocationId;
        this.state = state;
        this.district = district;
        this.city = city;
        this.locality = locality;
        this.pincode = pincode;
        this.createdAt = createdAt;
    }

    public Integer getPreferredLocationId() {
        return preferredLocationId;
    }

    public void setPreferredLocationId(Integer preferredLocationId) {
        this.preferredLocationId = preferredLocationId;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getLocality() {
        return locality;
    }

    public void setLocality(String locality) {
        this.locality = locality;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public Integer getPreferredRadiusKm() {
        return preferredRadiusKm;
    }

    public void setPreferredRadiusKm(Integer preferredRadiusKm) {
        this.preferredRadiusKm = preferredRadiusKm;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
