package com.rera.mitra.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.Promoter;

/**
 * Spring Data JPA repository for Promoter entities.
 */
@Repository
public interface PromoterRepository extends JpaRepository<Promoter, Integer> {

}
