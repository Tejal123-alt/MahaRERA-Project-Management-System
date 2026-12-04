package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.CostDetail;

/**
 * Spring Data JPA repository for CostDetail entities.
 */
@Repository
public interface CostDetailRepository extends JpaRepository<CostDetail, Integer> {

    List<CostDetail> findByProjectId(Integer projectId);
}
