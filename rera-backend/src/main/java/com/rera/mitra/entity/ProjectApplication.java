package com.rera.mitra.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a MahaRERA application record in the rera_application table.
 */
@Entity
@Table(name = "rera_application")
public class ProjectApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "application_id")
    private Integer applicationId;

    @Column(name = "promoter_id", nullable = false)
    private Integer promoterId;

    @Column(name = "application_number", nullable = false)
    private String applicationNumber;

    @Column(name = "payment_date")
    private LocalDate paymentDate;

    @Column(name = "amount_paid", precision = 15, scale = 2)
    private BigDecimal amountPaid;

    @Column(name = "information_type")
    private String informationType;

    @Column(name = "source_document_id")
    private Integer sourceDocumentId;

    public ProjectApplication() {
    }

    public ProjectApplication(Integer applicationId, Integer promoterId, String applicationNumber,
                              LocalDate paymentDate, BigDecimal amountPaid, String informationType,
                              Integer sourceDocumentId) {
        this.applicationId = applicationId;
        this.promoterId = promoterId;
        this.applicationNumber = applicationNumber;
        this.paymentDate = paymentDate;
        this.amountPaid = amountPaid;
        this.informationType = informationType;
        this.sourceDocumentId = sourceDocumentId;
    }

    public Integer getApplicationId() {
        return applicationId;
    }

    public void setApplicationId(Integer applicationId) {
        this.applicationId = applicationId;
    }

    public Integer getPromoterId() {
        return promoterId;
    }

    public void setPromoterId(Integer promoterId) {
        this.promoterId = promoterId;
    }

    public String getApplicationNumber() {
        return applicationNumber;
    }

    public void setApplicationNumber(String applicationNumber) {
        this.applicationNumber = applicationNumber;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public BigDecimal getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(BigDecimal amountPaid) {
        this.amountPaid = amountPaid;
    }

    public String getInformationType() {
        return informationType;
    }

    public void setInformationType(String informationType) {
        this.informationType = informationType;
    }

    public Integer getSourceDocumentId() {
        return sourceDocumentId;
    }

    public void setSourceDocumentId(Integer sourceDocumentId) {
        this.sourceDocumentId = sourceDocumentId;
    }
}
