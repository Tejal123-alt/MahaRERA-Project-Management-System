package com.rera.mitra.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a project document or certificate in the project_document table.
 */
@Entity
@Table(name = "project_document")
public class ProjectDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "project_document_id")
    private Integer projectDocumentId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "document_type", nullable = false)
    private String documentType;

    @Column(name = "document_name")
    private String documentName;

    @Column(name = "document_status")
    private String documentStatus;

    @Column(name = "issue_date")
    private LocalDate issueDate;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "is_extension_certificate")
    private Boolean extensionCertificate;

    @Column(name = "parent_document_id")
    private Integer parentDocumentId;

    @Column(name = "source_document_id")
    private Integer sourceDocumentId;

    @Column(name = "notes")
    private String notes;

    public ProjectDocument() {
    }

    public ProjectDocument(Integer projectDocumentId, Integer projectId, String documentType,
                           String documentName, String documentStatus, LocalDate issueDate,
                           LocalDate expiryDate, Boolean extensionCertificate, Integer parentDocumentId,
                           Integer sourceDocumentId, String notes) {
        this.projectDocumentId = projectDocumentId;
        this.projectId = projectId;
        this.documentType = documentType;
        this.documentName = documentName;
        this.documentStatus = documentStatus;
        this.issueDate = issueDate;
        this.expiryDate = expiryDate;
        this.extensionCertificate = extensionCertificate;
        this.parentDocumentId = parentDocumentId;
        this.sourceDocumentId = sourceDocumentId;
        this.notes = notes;
    }

    public Integer getProjectDocumentId() {
        return projectDocumentId;
    }

    public void setProjectDocumentId(Integer projectDocumentId) {
        this.projectDocumentId = projectDocumentId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentName() {
        return documentName;
    }

    public void setDocumentName(String documentName) {
        this.documentName = documentName;
    }

    public String getDocumentStatus() {
        return documentStatus;
    }

    public void setDocumentStatus(String documentStatus) {
        this.documentStatus = documentStatus;
    }

    public LocalDate getIssueDate() {
        return issueDate;
    }

    public void setIssueDate(LocalDate issueDate) {
        this.issueDate = issueDate;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public Boolean getExtensionCertificate() {
        return extensionCertificate;
    }

    public void setExtensionCertificate(Boolean extensionCertificate) {
        this.extensionCertificate = extensionCertificate;
    }

    public Integer getParentDocumentId() {
        return parentDocumentId;
    }

    public void setParentDocumentId(Integer parentDocumentId) {
        this.parentDocumentId = parentDocumentId;
    }

    public Integer getSourceDocumentId() {
        return sourceDocumentId;
    }

    public void setSourceDocumentId(Integer sourceDocumentId) {
        this.sourceDocumentId = sourceDocumentId;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
