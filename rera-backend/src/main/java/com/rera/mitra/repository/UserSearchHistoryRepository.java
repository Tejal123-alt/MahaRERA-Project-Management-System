package com.rera.mitra.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rera.mitra.entity.UserSearchHistory;

/**
 * Spring Data JPA repository for UserSearchHistory entities.
 */
@Repository
public interface UserSearchHistoryRepository extends JpaRepository<UserSearchHistory, Integer> {

    List<UserSearchHistory> findTop20ByUserIdOrderBySearchedAtDescSearchIdDesc(Integer userId);

    Optional<UserSearchHistory> findBySearchIdAndUserId(Integer searchId, Integer userId);

    void deleteByUserId(Integer userId);
}
