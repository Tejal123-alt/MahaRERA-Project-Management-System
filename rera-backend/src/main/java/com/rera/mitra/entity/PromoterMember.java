package com.rera.mitra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a promoter team member in the promoter_member table.
 */
@Entity
@Table(name = "promoter_member")
public class PromoterMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "member_id")
    private Integer memberId;

    @Column(name = "promoter_id", nullable = false)
    private Integer promoterId;

    @Column(name = "member_name", nullable = false)
    private String memberName;

    @Column(name = "designation")
    private String designation;

    public PromoterMember() {
    }

    public PromoterMember(Integer memberId, Integer promoterId, String memberName, String designation) {
        this.memberId = memberId;
        this.promoterId = promoterId;
        this.memberName = memberName;
        this.designation = designation;
    }

    public Integer getMemberId() {
        return memberId;
    }

    public void setMemberId(Integer memberId) {
        this.memberId = memberId;
    }

    public Integer getPromoterId() {
        return promoterId;
    }

    public void setPromoterId(Integer promoterId) {
        this.promoterId = promoterId;
    }

    public String getMemberName() {
        return memberName;
    }

    public void setMemberName(String memberName) {
        this.memberName = memberName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }
}
