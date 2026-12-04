package com.rera.mitra.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.ProjectDocument;

/**
 * Spring Data JPA repository for ProjectDocument entities.
 */
@Repository
public interface ProjectDocumentRepository extends JpaRepository<ProjectDocument, Integer> {

    List<ProjectDocument> findByProjectId(Integer projectId);
}
