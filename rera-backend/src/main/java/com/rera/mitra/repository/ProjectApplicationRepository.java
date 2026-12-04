package com.rera.mitra.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.ProjectApplication;

/**
 * Spring Data JPA repository for ProjectApplication entities.
 */
@Repository
public interface ProjectApplicationRepository extends JpaRepository<ProjectApplication, Integer> {

}
