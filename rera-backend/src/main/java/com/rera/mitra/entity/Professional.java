package com.rera.mitra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a project professional in the professional table.
 */
@Entity
@Table(name = "professional")
public class Professional {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "professional_id")
    private Integer professionalId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "professional_name")
    private String professionalName;

    @Column(name = "maha_rera_certificate_no")
    private String mahaReraCertificateNo;

    @Column(name = "professional_type")
    private String professionalType;

    public Professional() {
    }

    public Professional(Integer professionalId, Integer projectId, String professionalName,
                        String mahaReraCertificateNo, String professionalType) {
        this.professionalId = professionalId;
        this.projectId = projectId;
        this.professionalName = professionalName;
        this.mahaReraCertificateNo = mahaReraCertificateNo;
        this.professionalType = professionalType;
    }

    public Integer getProfessionalId() {
        return professionalId;
    }

    public void setProfessionalId(Integer professionalId) {
        this.professionalId = professionalId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getProfessionalName() {
        return professionalName;
    }

    public void setProfessionalName(String professionalName) {
        this.professionalName = professionalName;
    }

    public String getMahaReraCertificateNo() {
        return mahaReraCertificateNo;
    }

    public void setMahaReraCertificateNo(String mahaReraCertificateNo) {
        this.mahaReraCertificateNo = mahaReraCertificateNo;
    }

    public String getProfessionalType() {
        return professionalType;
    }

    public void setProfessionalType(String professionalType) {
        this.professionalType = professionalType;
    }
}
