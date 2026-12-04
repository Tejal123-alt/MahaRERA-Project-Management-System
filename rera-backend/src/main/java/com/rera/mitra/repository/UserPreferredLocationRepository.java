package com.rera.mitra.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.UserPreferredLocation;

/**
 * Spring Data JPA repository for UserPreferredLocation entities.
 */
@Repository
public interface UserPreferredLocationRepository extends JpaRepository<UserPreferredLocation, Integer> {

    List<UserPreferredLocation> findByUserIdOrderByCreatedAtDesc(Integer userId);

    Optional<UserPreferredLocation> findByPreferredLocationIdAndUserId(Integer preferredLocationId, Integer userId);
}
