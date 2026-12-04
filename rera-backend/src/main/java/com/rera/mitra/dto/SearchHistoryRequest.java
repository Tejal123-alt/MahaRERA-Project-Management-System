package com.rera.mitra.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * Request DTO for recording a user's project search history entry.
 */
public class SearchHistoryRequest {

    @Size(max = 255, message = "Search keyword must not exceed 255 characters.")
    private String searchKeyword;

    @Size(max = 100, message = "Filter status must not exceed 100 characters.")
    private String filterStatus;

    @Size(max = 100, message = "Filter type must not exceed 100 characters.")
    private String filterType;

    @Size(max = 255, message = "Filter location must not exceed 255 characters.")
    private String filterLocation;

    @Size(max = 10, message = "Filter completion year must not exceed 10 characters.")
    private String filterCompletionYear;

    @Min(value = 0, message = "Result count cannot be negative.")
    private Integer resultCount;

    public SearchHistoryRequest() {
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
}
