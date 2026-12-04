package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.DevelopmentWork;

/**
 * Spring Data JPA repository for DevelopmentWork entities.
 */
@Repository
public interface DevelopmentWorkRepository extends JpaRepository<DevelopmentWork, Integer> {

    List<DevelopmentWork> findByProjectId(Integer projectId);
}
