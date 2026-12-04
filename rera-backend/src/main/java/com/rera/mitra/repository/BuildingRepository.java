package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.Building;

/**
 * Spring Data JPA repository for Building entities.
 */
@Repository
public interface BuildingRepository extends JpaRepository<Building, Integer> {

    List<Building> findByProjectId(Integer projectId);
}
