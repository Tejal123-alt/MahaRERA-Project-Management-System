package com.rera.mitra.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a user's preferred project-search location in user_preferred_location.
 */
@Entity
@Table(name = "user_preferred_location")
public class UserPreferredLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "preferred_location_id")
    private Integer preferredLocationId;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "district", length = 100)
    private String district;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "locality", length = 150)
    private String locality;

    @Column(name = "pincode", length = 10)
    private String pincode;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public UserPreferredLocation() {
    }

    public UserPreferredLocation(Integer preferredLocationId, Integer userId, String state,
                                 String district, String city, String locality, String pincode) {
        this.preferredLocationId = preferredLocationId;
        this.userId = userId;
        this.state = state;
        this.district = district;
        this.city = city;
        this.locality = locality;
        this.pincode = pincode;
    }

    public Integer getPreferredLocationId() {
        return preferredLocationId;
    }

    public void setPreferredLocationId(Integer preferredLocationId) {
        this.preferredLocationId = preferredLocationId;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
