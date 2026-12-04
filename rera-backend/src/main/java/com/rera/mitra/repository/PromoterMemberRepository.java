package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.PromoterMember;

/**
 * Spring Data JPA repository for PromoterMember entities.
 */
@Repository
public interface PromoterMemberRepository extends JpaRepository<PromoterMember, Integer> {

    List<PromoterMember> findByPromoterId(Integer promoterId);
}
