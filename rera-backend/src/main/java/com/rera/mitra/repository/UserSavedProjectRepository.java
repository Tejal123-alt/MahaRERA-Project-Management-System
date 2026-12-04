package com.rera.mitra.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.UserSavedProject;

/**
 * Spring Data JPA repository for UserSavedProject entities.
 */
@Repository
public interface UserSavedProjectRepository extends JpaRepository<UserSavedProject, Integer> {

    List<UserSavedProject> findByUserIdOrderByCreatedAtDesc(Integer userId);

    Optional<UserSavedProject> findByUserIdAndProjectId(Integer userId, Integer projectId);

    boolean existsByUserIdAndProjectId(Integer userId, Integer projectId);

    void deleteByUserIdAndProjectId(Integer userId, Integer projectId);
}
