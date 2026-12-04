package com.rera.mitra.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a project cost breakdown entry in the cost_detail table.
 */
@Entity
@Table(name = "cost_detail")
public class CostDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cost_id")
    private Integer costId;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "cost_category")
    private String costCategory;

    @Column(name = "cost_particular")
    private String costParticular;

    @Column(name = "estimated_amount", precision = 18, scale = 2)
    private BigDecimal estimatedAmount;

    @Column(name = "actual_amount", precision = 18, scale = 2)
    private BigDecimal actualAmount;

    public CostDetail() {
    }

    public CostDetail(Integer costId, Integer projectId, String costCategory, String costParticular,
                      BigDecimal estimatedAmount, BigDecimal actualAmount) {
        this.costId = costId;
        this.projectId = projectId;
        this.costCategory = costCategory;
        this.costParticular = costParticular;
        this.estimatedAmount = estimatedAmount;
        this.actualAmount = actualAmount;
    }

    public Integer getCostId() {
        return costId;
    }

    public void setCostId(Integer costId) {
        this.costId = costId;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getCostCategory() {
        return costCategory;
    }

    public void setCostCategory(String costCategory) {
        this.costCategory = costCategory;
    }

    public String getCostParticular() {
        return costParticular;
    }

    public void setCostParticular(String costParticular) {
        this.costParticular = costParticular;
    }

    public BigDecimal getEstimatedAmount() {
        return estimatedAmount;
    }

    public void setEstimatedAmount(BigDecimal estimatedAmount) {
        this.estimatedAmount = estimatedAmount;
    }

    public BigDecimal getActualAmount() {
        return actualAmount;
    }

    public void setActualAmount(BigDecimal actualAmount) {
        this.actualAmount = actualAmount;
    }
}
