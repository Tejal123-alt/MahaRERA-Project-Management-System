package com.rera.mitra.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTO representing a user's residential location details.
 */
public class ResidentialLocationDTO {

    private Integer residentialLocationId;

    @NotBlank(message = "Country is required.")
    @Size(max = 100, message = "Country must not exceed 100 characters.")
    private String country = "India";

    @NotBlank(message = "State is required.")
    @Size(max = 100, message = "State must not exceed 100 characters.")
    private String state;

    @NotBlank(message = "District is required.")
    @Size(max = 100, message = "District must not exceed 100 characters.")
    private String district;

    @NotBlank(message = "City is required.")
    @Size(max = 100, message = "City must not exceed 100 characters.")
    private String city;

    @Size(max = 150, message = "Locality must not exceed 150 characters.")
    private String locality;

    @NotBlank(message = "PIN code is required.")
    @Pattern(regexp = "^\\d{6}$", message = "PIN code must be a valid 6-digit number.")
    private String pincode;

    @DecimalMin(value = "-90.0", message = "Latitude must be >= -90.")
    @DecimalMax(value = "90.0", message = "Latitude must be <= 90.")
    private BigDecimal latitude;

    @DecimalMin(value = "-180.0", message = "Longitude must be >= -180.")
    @DecimalMax(value = "180.0", message = "Longitude must be <= 180.")
    private BigDecimal longitude;

    @Size(max = 20, message = "Location source must not exceed 20 characters.")
    private String locationSource = "MANUAL";

    private LocalDateTime updatedAt;

    public ResidentialLocationDTO() {
    }

    public ResidentialLocationDTO(Integer residentialLocationId, String country, String state,
                                  String district, String city, String locality, String pincode,
                                  BigDecimal latitude, BigDecimal longitude, String locationSource,
                                  LocalDateTime updatedAt) {
        this.residentialLocationId = residentialLocationId;
        this.country = country;
        this.state = state;
        this.district = district;
        this.city = city;
        this.locality = locality;
        this.pincode = pincode;
        this.latitude = latitude;
        this.longitude = longitude;
        this.locationSource = locationSource;
        this.updatedAt = updatedAt;
    }

    public Integer getResidentialLocationId() {
        return residentialLocationId;
    }

    public void setResidentialLocationId(Integer residentialLocationId) {
        this.residentialLocationId = residentialLocationId;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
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

    public BigDecimal getLatitude() {
        return latitude;
    }

    public void setLatitude(BigDecimal latitude) {
        this.latitude = latitude;
    }

    public BigDecimal getLongitude() {
        return longitude;
    }

    public void setLongitude(BigDecimal longitude) {
        this.longitude = longitude;
    }

    public String getLocationSource() {
        return locationSource;
    }

    public void setLocationSource(String locationSource) {
        this.locationSource = locationSource;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
