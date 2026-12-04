package com.rera.mitra.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request DTO for registering a new RERA Mitra user account.
 */
public class RegisterRequest {

    @NotBlank(message = "Full name is required.")
    @Size(max = 150, message = "Full name must not exceed 150 characters.")
    private String fullName;

    @NotBlank(message = "Email address is required.")
    @Email(message = "Please provide a valid email address.")
    @Size(max = 190, message = "Email address must not exceed 190 characters.")
    private String email;

    @NotBlank(message = "Mobile number is required.")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Mobile number must be a valid 10-digit Indian mobile number.")
    private String mobileNumber;

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 100, message = "Password must be at least 8 characters long.")
    private String password;

    @NotBlank(message = "Confirm password is required.")
    private String confirmPassword;

    @Size(max = 100, message = "Occupation must not exceed 100 characters.")
    private String occupation;

    @Size(max = 50, message = "Preferred language must not exceed 50 characters.")
    private String preferredLanguage;

    @NotNull(message = "Preferred search radius is required.")
    private Integer preferredRadiusKm = 10;

    @Valid
    private ResidentialLocationDTO residentialLocation;

    @Valid
    private List<PreferredLocationDTO> preferredLocations;

    public RegisterRequest() {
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getConfirmPassword() {
        return confirmPassword;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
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
        this.preferredLocations = preferredLocations;
    }
}
