package com.rera.mitra.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Safe response DTO containing non-sensitive user profile details.
 */
public class UserProfileDTO {

    private Integer userId;
    private String fullName;
    private String email;
    private String mobileNumber;
    private String occupation;
    private String preferredLanguage;
    private Integer preferredRadiusKm;
    private Boolean active;
    private LocalDateTime createdAt;
    private ResidentialLocationDTO residentialLocation;
    private List<PreferredLocationDTO> preferredLocations = new ArrayList<>();

    public UserProfileDTO() {
    }

    public UserProfileDTO(Integer userId, String fullName, String email, String mobileNumber,
                          String occupation, String preferredLanguage, Integer preferredRadiusKm,
                          Boolean active, LocalDateTime createdAt) {
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.mobileNumber = mobileNumber;
        this.occupation = occupation;
        this.preferredLanguage = preferredLanguage;
        this.preferredRadiusKm = preferredRadiusKm;
        this.active = active;
        this.createdAt = createdAt;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getOccupation() {
        return occupation;
    }

    public void setOccupation(String occupation) {
        this.occupation = occupation;
    }

    public String getPreferredLanguage() {
        return preferredLanguage;
    }

    public void setPreferredLanguage(String preferredLanguage) {
        this.preferredLanguage = preferredLanguage;
    }

    public Integer getPreferredRadiusKm() {
        return preferredRadiusKm;
    }

    public void setPreferredRadiusKm(Integer preferredRadiusKm) {
        this.preferredRadiusKm = preferredRadiusKm;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public ResidentialLocationDTO getResidentialLocation() {
        return residentialLocation;
    }

    public void setResidentialLocation(ResidentialLocationDTO residentialLocation) {
        this.residentialLocation = residentialLocation;
    }

    public List<PreferredLocationDTO> getPreferredLocations() {
        return preferredLocations;
    }

    public void setPreferredLocations(List<PreferredLocationDTO> preferredLocations) {
        this.preferredLocations = preferredLocations != null ? preferredLocations : new ArrayList<>();
    }
}
