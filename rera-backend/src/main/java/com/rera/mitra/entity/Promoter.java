package com.rera.mitra.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a real estate promoter in the promoter table.
 */
@Entity
@Table(name = "promoter")
public class Promoter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "promoter_id")
    private Integer promoterId;

    @Column(name = "promoter_name", nullable = false)
    private String promoterName;

    @Column(name = "organization_type")
    private String organizationType;

    @Column(name = "past_experience")
    private Boolean pastExperience;

    @Column(name = "website")
    private String website;

    @Column(name = "address_block")
    private String addressBlock;

    @Column(name = "address_building")
    private String addressBuilding;

    @Column(name = "address_street")
    private String addressStreet;

    @Column(name = "address_locality")
    private String addressLocality;

    @Column(name = "address_landmark")
    private String addressLandmark;

    @Column(name = "state")
    private String state;

    @Column(name = "division")
    private String division;

    @Column(name = "district")
    private String district;

    @Column(name = "taluka")
    private String taluka;

    @Column(name = "village")
    private String village;

    @Column(name = "pincode")
    private String pincode;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Promoter() {
    }

    public Promoter(Integer promoterId, String promoterName, String organizationType, Boolean pastExperience,
                    String website, String addressBlock, String addressBuilding, String addressStreet,
                    String addressLocality, String addressLandmark, String state, String division,
                    String district, String taluka, String village, String pincode, LocalDateTime createdAt) {
        this.promoterId = promoterId;
        this.promoterName = promoterName;
        this.organizationType = organizationType;
        this.pastExperience = pastExperience;
        this.website = website;
        this.addressBlock = addressBlock;
        this.addressBuilding = addressBuilding;
        this.addressStreet = addressStreet;
        this.addressLocality = addressLocality;
        this.addressLandmark = addressLandmark;
        this.state = state;
        this.division = division;
        this.district = district;
        this.taluka = taluka;
        this.village = village;
        this.pincode = pincode;
        this.createdAt = createdAt;
    }

    public Integer getPromoterId() {
        return promoterId;
    }

    public void setPromoterId(Integer promoterId) {
        this.promoterId = promoterId;
    }

    public String getPromoterName() {
        return promoterName;
    }

    public void setPromoterName(String promoterName) {
        this.promoterName = promoterName;
    }

    public String getOrganizationType() {
        return organizationType;
    }

    public void setOrganizationType(String organizationType) {
        this.organizationType = organizationType;
    }

    public Boolean getPastExperience() {
        return pastExperience;
    }

    public void setPastExperience(Boolean pastExperience) {
        this.pastExperience = pastExperience;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getAddressBlock() {
        return addressBlock;
    }

    public void setAddressBlock(String addressBlock) {
        this.addressBlock = addressBlock;
    }

    public String getAddressBuilding() {
        return addressBuilding;
    }

    public void setAddressBuilding(String addressBuilding) {
        this.addressBuilding = addressBuilding;
    }

    public String getAddressStreet() {
        return addressStreet;
    }

    public void setAddressStreet(String addressStreet) {
        this.addressStreet = addressStreet;
    }

    public String getAddressLocality() {
        return addressLocality;
    }

    public void setAddressLocality(String addressLocality) {
        this.addressLocality = addressLocality;
    }

    public String getAddressLandmark() {
        return addressLandmark;
    }

    public void setAddressLandmark(String addressLandmark) {
        this.addressLandmark = addressLandmark;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getDivision() {
        return division;
    }

    public void setDivision(String division) {
        this.division = division;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getTaluka() {
        return taluka;
    }

    public void setTaluka(String taluka) {
        this.taluka = taluka;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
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
