package com.rera.mitra.dto;

import java.util.ArrayList;
import java.util.List;

import com.rera.mitra.entity.ApartmentType;
import com.rera.mitra.entity.BankAccount;
import com.rera.mitra.entity.Building;
import com.rera.mitra.entity.CostDetail;
import com.rera.mitra.entity.DevelopmentWork;
import com.rera.mitra.entity.ParkingSummary;
import com.rera.mitra.entity.Professional;
import com.rera.mitra.entity.ProjectApplication;
import com.rera.mitra.entity.ProjectDocument;
import com.rera.mitra.entity.ProjectLocation;
import com.rera.mitra.entity.Promoter;
import com.rera.mitra.entity.PromoterMember;
import com.rera.mitra.entity.Rera;

/**
 * DTO combining core project details with all related RERA project data.
 */
public class ProjectDetailsDTO {

    private Rera project;
    private Promoter promoter;
    private ProjectLocation location;
    private ProjectApplication application;
    private List<PromoterMember> promoterMembers = new ArrayList<>();
    private List<Building> buildings = new ArrayList<>();
    private List<ApartmentType> apartmentTypes = new ArrayList<>();
    private List<DevelopmentWork> developmentWorks = new ArrayList<>();
    private List<CostDetail> costDetails = new ArrayList<>();
    private List<ProjectDocument> documents = new ArrayList<>();
    private List<Professional> professionals = new ArrayList<>();
    private List<ParkingSummary> parkingSummaries = new ArrayList<>();
    private List<BankAccount> bankAccounts = new ArrayList<>();

    public ProjectDetailsDTO() {
    }

    public ProjectDetailsDTO(Rera project, Promoter promoter, ProjectLocation location,
                             ProjectApplication application, List<PromoterMember> promoterMembers,
                             List<Building> buildings, List<ApartmentType> apartmentTypes,
                             List<DevelopmentWork> developmentWorks, List<CostDetail> costDetails,
                             List<ProjectDocument> documents, List<Professional> professionals,
                             List<ParkingSummary> parkingSummaries, List<BankAccount> bankAccounts) {
        this.project = project;
        this.promoter = promoter;
        this.location = location;
        this.application = application;
        this.promoterMembers = safeList(promoterMembers);
        this.buildings = safeList(buildings);
        this.apartmentTypes = safeList(apartmentTypes);
        this.developmentWorks = safeList(developmentWorks);
        this.costDetails = safeList(costDetails);
        this.documents = safeList(documents);
        this.professionals = safeList(professionals);
        this.parkingSummaries = safeList(parkingSummaries);
        this.bankAccounts = safeList(bankAccounts);
    }

    private <T> List<T> safeList(List<T> items) {
        return items != null ? items : new ArrayList<>();
    }

    public Rera getProject() {
        return project;
    }

    public void setProject(Rera project) {
        this.project = project;
    }

    public Promoter getPromoter() {
        return promoter;
    }

    public void setPromoter(Promoter promoter) {
        this.promoter = promoter;
    }

    public ProjectLocation getLocation() {
        return location;
    }

    public void setLocation(ProjectLocation location) {
        this.location = location;
    }

    public ProjectApplication getApplication() {
        return application;
    }

    public void setApplication(ProjectApplication application) {
        this.application = application;
    }

    public List<PromoterMember> getPromoterMembers() {
        return promoterMembers;
    }

    public void setPromoterMembers(List<PromoterMember> promoterMembers) {
        this.promoterMembers = safeList(promoterMembers);
    }

    public List<Building> getBuildings() {
        return buildings;
    }

    public void setBuildings(List<Building> buildings) {
        this.buildings = safeList(buildings);
    }

    public List<ApartmentType> getApartmentTypes() {
        return apartmentTypes;
    }

    public void setApartmentTypes(List<ApartmentType> apartmentTypes) {
        this.apartmentTypes = safeList(apartmentTypes);
    }

    public List<DevelopmentWork> getDevelopmentWorks() {
        return developmentWorks;
    }

    public void setDevelopmentWorks(List<DevelopmentWork> developmentWorks) {
        this.developmentWorks = safeList(developmentWorks);
    }

    public List<CostDetail> getCostDetails() {
        return costDetails;
    }

    public void setCostDetails(List<CostDetail> costDetails) {
        this.costDetails = safeList(costDetails);
    }

    public List<ProjectDocument> getDocuments() {
        return documents;
    }

    public void setDocuments(List<ProjectDocument> documents) {
        this.documents = safeList(documents);
    }

    public List<Professional> getProfessionals() {
        return professionals;
    }

    public void setProfessionals(List<Professional> professionals) {
        this.professionals = safeList(professionals);
    }

    public List<ParkingSummary> getParkingSummaries() {
        return parkingSummaries;
    }

    public void setParkingSummaries(List<ParkingSummary> parkingSummaries) {
        this.parkingSummaries = safeList(parkingSummaries);
    }

    public List<BankAccount> getBankAccounts() {
        return bankAccounts;
    }

    public void setBankAccounts(List<BankAccount> bankAccounts) {
        this.bankAccounts = safeList(bankAccounts);
    }
}
