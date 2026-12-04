package com.rera.mitra.dto;

import java.time.LocalDateTime;

/**
 * Response DTO representing a recorded search history entry.
 */
public class SearchHistoryDTO {

    private Integer searchId;
    private String searchKeyword;
    private String filterStatus;
    private String filterType;
    private String filterLocation;
    private String filterCompletionYear;
    private Integer resultCount;
    private LocalDateTime searchedAt;

    public SearchHistoryDTO() {
    }

    public SearchHistoryDTO(Integer searchId, String searchKeyword, String filterStatus,
                            String filterType, String filterLocation, String filterCompletionYear,
                            Integer resultCount, LocalDateTime searchedAt) {
        this.searchId = searchId;
        this.searchKeyword = searchKeyword;
        this.filterStatus = filterStatus;
        this.filterType = filterType;
        this.filterLocation = filterLocation;
        this.filterCompletionYear = filterCompletionYear;
        this.resultCount = resultCount;
        this.searchedAt = searchedAt;
    }

    public Integer getSearchId() {
        return searchId;
    }

    public void setSearchId(Integer searchId) {
        this.searchId = searchId;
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
