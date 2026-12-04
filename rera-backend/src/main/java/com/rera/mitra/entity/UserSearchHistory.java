package com.rera.mitra.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a user's search history entry in user_search_history.
 */
@Entity
@Table(name = "user_search_history")
public class UserSearchHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "search_id")
    private Integer searchId;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "search_keyword", length = 255)
    private String searchKeyword;

    @Column(name = "filter_status", length = 100)
    private String filterStatus;

    @Column(name = "filter_type", length = 100)
    private String filterType;

    @Column(name = "filter_location", length = 255)
    private String filterLocation;

    @Column(name = "filter_completion_year", length = 10)
    private String filterCompletionYear;

    @Column(name = "result_count")
    private Integer resultCount;

    @Column(name = "searched_at", insertable = false, updatable = false)
    private LocalDateTime searchedAt;

    public UserSearchHistory() {
    }

    public UserSearchHistory(Integer searchId, Integer userId, String searchKeyword,
                             String filterStatus, String filterType, String filterLocation,
                             String filterCompletionYear, Integer resultCount) {
        this.searchId = searchId;
        this.userId = userId;
        this.searchKeyword = searchKeyword;
        this.filterStatus = filterStatus;
        this.filterType = filterType;
        this.filterLocation = filterLocation;
        this.filterCompletionYear = filterCompletionYear;
        this.resultCount = resultCount;
    }

    public Integer getSearchId() {
        return searchId;
    }

    public void setSearchId(Integer searchId) {
        this.searchId = searchId;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getSearchKeyword() {
        return searchKeyword;
    }

    public void setSearchKeyword(String searchKeyword) {
        this.searchKeyword = searchKeyword;
    }

    public String getFilterStatus() {
        return filterStatus;
    }

    public void setFilterStatus(String filterStatus) {
        this.filterStatus = filterStatus;
    }

    public String getFilterType() {
        return filterType;
    }

    public void setFilterType(String filterType) {
        this.filterType = filterType;
    }

    public String getFilterLocation() {
        return filterLocation;
    }

    public void setFilterLocation(String filterLocation) {
        this.filterLocation = filterLocation;
    }

    public String getFilterCompletionYear() {
        return filterCompletionYear;
    }

    public void setFilterCompletionYear(String filterCompletionYear) {
        this.filterCompletionYear = filterCompletionYear;
    }

    public Integer getResultCount() {
        return resultCount;
    }

    public void setResultCount(Integer resultCount) {
        this.resultCount = resultCount;
    }

    public LocalDateTime getSearchedAt() {
        return searchedAt;
    }

    public void setSearchedAt(LocalDateTime searchedAt) {
        this.searchedAt = searchedAt;
    }
}
