package com.rera.mitra.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.UserResidentialLocation;

/**
 * Spring Data JPA repository for UserResidentialLocation entities.
 */
@Repository
public interface UserResidentialLocationRepository extends JpaRepository<UserResidentialLocation, Integer> {

    Optional<UserResidentialLocation> findByUserId(Integer userId);
}
