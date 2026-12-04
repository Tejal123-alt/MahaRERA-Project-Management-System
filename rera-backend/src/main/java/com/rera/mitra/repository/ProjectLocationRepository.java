package com.rera.mitra.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.ProjectLocation;

/**
 * Spring Data JPA repository for ProjectLocation entities.
 */
@Repository
public interface ProjectLocationRepository extends JpaRepository<ProjectLocation, Integer> {

    Optional<ProjectLocation> findByProjectId(Integer projectId);
}
