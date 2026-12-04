package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.ApartmentType;

/**
 * Spring Data JPA repository for ApartmentType entities.
 */
@Repository
public interface ApartmentTypeRepository extends JpaRepository<ApartmentType, Integer> {

    List<ApartmentType> findByProjectId(Integer projectId);
}
