package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.Professional;

/**
 * Spring Data JPA repository for Professional entities.
 */
@Repository
public interface ProfessionalRepository extends JpaRepository<Professional, Integer> {

    List<Professional> findByProjectId(Integer projectId);
}
