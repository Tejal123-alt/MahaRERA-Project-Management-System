package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.ParkingSummary;

/**
 * Spring Data JPA repository for ParkingSummary entities.
 */
@Repository
public interface ParkingSummaryRepository extends JpaRepository<ParkingSummary, Integer> {

    List<ParkingSummary> findByProjectId(Integer projectId);
}
