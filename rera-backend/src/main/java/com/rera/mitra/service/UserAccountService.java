package com.rera.mitra.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rera.mitra.dto.PreferredLocationDTO;
import com.rera.mitra.dto.ResidentialLocationDTO;
import com.rera.mitra.dto.SavedProjectDTO;
import com.rera.mitra.dto.SavedProjectSyncResponse;
import com.rera.mitra.dto.SearchHistoryDTO;
import com.rera.mitra.dto.SearchHistoryRequest;
import com.rera.mitra.dto.UpdateProfileRequest;
import com.rera.mitra.dto.UserProfileDTO;
import com.rera.mitra.entity.AppUser;
import com.rera.mitra.entity.Rera;
import com.rera.mitra.entity.UserPreferredLocation;
import com.rera.mitra.entity.UserResidentialLocation;
import com.rera.mitra.entity.UserSavedProject;
import com.rera.mitra.entity.UserSearchHistory;
import com.rera.mitra.repository.AppUserRepository;
import com.rera.mitra.repository.ReraRepository;
import com.rera.mitra.repository.UserPreferredLocationRepository;
import com.rera.mitra.repository.UserResidentialLocationRepository;
import com.rera.mitra.repository.UserSavedProjectRepository;
import com.rera.mitra.repository.UserSearchHistoryRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/**
 * Service managing authenticated user profile, locations, saved projects, and search history.
 */
@Service
public class UserAccountService {

    private final AppUserRepository appUserRepository;
    private final UserResidentialLocationRepository residentialLocationRepository;
    private final UserPreferredLocationRepository preferredLocationRepository;
    private final UserSavedProjectRepository savedProjectRepository;
    private final UserSearchHistoryRepository searchHistoryRepository;
    private final ReraRepository reraRepository;
    private final AuthService authService;

    @PersistenceContext
    private EntityManager entityManager;

    public UserAccountService(AppUserRepository appUserRepository,
                              UserResidentialLocationRepository residentialLocationRepository,
                              UserPreferredLocationRepository preferredLocationRepository,
                              UserSavedProjectRepository savedProjectRepository,
                              UserSearchHistoryRepository searchHistoryRepository,
                              ReraRepository reraRepository,
                              AuthService authService) {
        this.appUserRepository = appUserRepository;
        this.residentialLocationRepository = residentialLocationRepository;
        this.preferredLocationRepository = preferredLocationRepository;
        this.savedProjectRepository = savedProjectRepository;
        this.searchHistoryRepository = searchHistoryRepository;
        this.reraRepository = reraRepository;
        this.authService = authService;
    }

    private AppUser getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required.");
        }
        return appUserRepository.findByEmailIgnoreCase(auth.getName().trim().toLowerCase())
                .filter(u -> Boolean.TRUE.equals(u.getActive()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
    }

    @Transactional(readOnly = true)
    public UserProfileDTO getProfile() {
        return authService.buildFullUserProfile(getCurrentUser());
    }

    @Transactional
    public UserProfileDTO updateProfile(UpdateProfileRequest request) {
        AppUser user = getCurrentUser();
        applyPreferredRadiusIfProvided(user, request.getPreferredRadiusKm());

        user.setFullName(request.getFullName().trim());
        user.setMobileNumber(request.getMobileNumber().trim());
        user.setOccupation(authService.trimToNull(request.getOccupation()));
        user.setPreferredLanguage(authService.trimToNull(request.getPreferredLanguage()));

        AppUser saved = appUserRepository.saveAndFlush(user);
        entityManager.refresh(saved);
        return authService.buildFullUserProfile(saved);
    }

    @Transactional(readOnly = true)
    public ResidentialLocationDTO getResidentialLocation() {
        AppUser user = getCurrentUser();
        UserResidentialLocation loc = residentialLocationRepository.findByUserId(user.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Residential location has not been set."));
        return authService.toResidentialLocationDTO(loc);
    }

    @Transactional
    public ResidentialLocationDTO upsertResidentialLocation(ResidentialLocationDTO dto) {
        AppUser user = getCurrentUser();
        UserResidentialLocation prepared = authService.buildResidentialEntity(user.getUserId(), dto);

        Optional<UserResidentialLocation> existingOpt = residentialLocationRepository.findByUserId(user.getUserId());
        UserResidentialLocation target;
        if (existingOpt.isPresent()) {
            target = existingOpt.get();
            target.setCountry(prepared.getCountry());
            target.setState(prepared.getState());
            target.setDistrict(prepared.getDistrict());
            target.setCity(prepared.getCity());
            target.setLocality(prepared.getLocality());
            target.setPincode(prepared.getPincode());
            target.setLatitude(prepared.getLatitude());
            target.setLongitude(prepared.getLongitude());
            target.setLocationSource(prepared.getLocationSource());
        } else {
            target = prepared;
        }

        UserResidentialLocation saved = residentialLocationRepository.saveAndFlush(target);
        entityManager.refresh(saved);
        return authService.toResidentialLocationDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<PreferredLocationDTO> getPreferredLocations() {
        AppUser user = getCurrentUser();
        List<PreferredLocationDTO> result = new ArrayList<>();
        for (UserPreferredLocation loc : preferredLocationRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId())) {
            result.add(toPreferredLocationDTOWithRadius(loc, user.getPreferredRadiusKm()));
        }
        return result;
    }

    @Transactional
    public PreferredLocationDTO addPreferredLocation(PreferredLocationDTO dto) {
        AppUser user = getCurrentUser();
        applyPreferredRadiusIfProvided(user, dto.getPreferredRadiusKm());

        UserPreferredLocation entity = authService.buildPreferredEntity(user.getUserId(), dto);
        ensureNoDuplicatePreferredLocation(user.getUserId(), entity, null);

        if (dto.getPreferredRadiusKm() != null) {
            appUserRepository.saveAndFlush(user);
        }
        UserPreferredLocation saved = preferredLocationRepository.saveAndFlush(entity);
        entityManager.refresh(saved);
        return toPreferredLocationDTOWithRadius(saved, user.getPreferredRadiusKm());
    }

    @Transactional
    public PreferredLocationDTO updatePreferredLocation(Integer id, PreferredLocationDTO dto) {
        AppUser user = getCurrentUser();
        UserPreferredLocation existing = preferredLocationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Preferred location not found."));

        if (!existing.getUserId().equals(user.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to modify this location.");
        }

        applyPreferredRadiusIfProvided(user, dto.getPreferredRadiusKm());
        UserPreferredLocation validated = authService.buildPreferredEntity(user.getUserId(), dto);
        ensureNoDuplicatePreferredLocation(user.getUserId(), validated, existing.getPreferredLocationId());

        if (dto.getPreferredRadiusKm() != null) {
            appUserRepository.saveAndFlush(user);
        }
        existing.setState(validated.getState());
        existing.setDistrict(validated.getDistrict());
        existing.setCity(validated.getCity());
        existing.setLocality(validated.getLocality());
        existing.setPincode(validated.getPincode());

        UserPreferredLocation saved = preferredLocationRepository.saveAndFlush(existing);
        entityManager.refresh(saved);
        return toPreferredLocationDTOWithRadius(saved, user.getPreferredRadiusKm());
    }

    private void applyPreferredRadiusIfProvided(AppUser user, Integer radius) {
        if (radius != null) {
            if (!AuthService.ALLOWED_RADII_KM.contains(radius)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Preferred radius must be 5, 10, 25, 50, or 100 km.");
            }
            user.setPreferredRadiusKm(radius);
        }
    }

    private void ensureNoDuplicatePreferredLocation(Integer userId,
                                                  UserPreferredLocation candidate,
                                                  Integer excludeLocationId) {
        List<UserPreferredLocation> existingLocations =
                preferredLocationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        for (UserPreferredLocation existing : existingLocations) {
            if (excludeLocationId != null && excludeLocationId.equals(existing.getPreferredLocationId())) {
                continue;
            }
            if (sameLocationValues(existing, candidate)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "This preferred location is already saved.");
            }
        }
    }

    private boolean sameLocationValues(UserPreferredLocation first, UserPreferredLocation second) {
        return Objects.equals(normalizeField(first.getState()), normalizeField(second.getState()))
                && Objects.equals(normalizeField(first.getDistrict()), normalizeField(second.getDistrict()))
                && Objects.equals(normalizeField(first.getCity()), normalizeField(second.getCity()))
                && Objects.equals(normalizeField(first.getLocality()), normalizeField(second.getLocality()))
                && Objects.equals(normalizeField(first.getPincode()), normalizeField(second.getPincode()));
    }

    private String normalizeField(String value) {
        String trimmed = authService.trimToNull(value);
        return trimmed != null ? trimmed.toLowerCase() : null;
    }

    private PreferredLocationDTO toPreferredLocationDTOWithRadius(UserPreferredLocation entity,
                                                                   Integer preferredRadiusKm) {
        PreferredLocationDTO dto = authService.toPreferredLocationDTO(entity);
        dto.setPreferredRadiusKm(preferredRadiusKm);
        return dto;
    }

    @Transactional
    public void deletePreferredLocation(Integer id) {
        AppUser user = getCurrentUser();
        UserPreferredLocation existing = preferredLocationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Preferred location not found."));

        if (!existing.getUserId().equals(user.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to delete this location.");
        }
        preferredLocationRepository.delete(existing);
    }

    @Transactional(readOnly = true)
    public List<SavedProjectDTO> getSavedProjects() {
        AppUser user = getCurrentUser();
        List<UserSavedProject> savedEntries = savedProjectRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId());
        List<SavedProjectDTO> list = new ArrayList<>();
        for (UserSavedProject entry : savedEntries) {
            reraRepository.findById(entry.getProjectId())
                    .ifPresent(project -> list.add(toSavedProjectDTO(entry, project)));
        }
        return list;
    }

    @Transactional
    public SavedProjectDTO saveProject(Integer projectId) {
        if (projectId == null || projectId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project ID must be a positive integer.");
        }
        AppUser user = getCurrentUser();
        Rera project = reraRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));

        if (savedProjectRepository.existsByUserIdAndProjectId(user.getUserId(), projectId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Project is already saved.");
        }

        UserSavedProject savedEntity = new UserSavedProject(null, user.getUserId(), projectId);
        UserSavedProject flushed = savedProjectRepository.saveAndFlush(savedEntity);
        entityManager.refresh(flushed);
        return toSavedProjectDTO(flushed, project);
    }

    @Transactional
    public SavedProjectSyncResponse syncSavedProjects(List<Integer> projectIds) {
        AppUser user = getCurrentUser();
        int addedCount = 0;
        int alreadySavedCount = 0;
        int invalidCount = 0;

        if (projectIds != null) {
            for (Integer projectId : projectIds) {
                if (projectId == null || projectId <= 0 || !reraRepository.existsById(projectId)) {
                    invalidCount++;
                    continue;
                }
                if (savedProjectRepository.existsByUserIdAndProjectId(user.getUserId(), projectId)) {
                    alreadySavedCount++;
                    continue;
                }
                UserSavedProject savedEntity = new UserSavedProject(null, user.getUserId(), projectId);
                UserSavedProject flushed = savedProjectRepository.saveAndFlush(savedEntity);
                entityManager.refresh(flushed);
                addedCount++;
            }
        }

        List<SavedProjectDTO> allSaved = getSavedProjects();
        return new SavedProjectSyncResponse(
                addedCount,
                alreadySavedCount,
                invalidCount,
                allSaved.size(),
                allSaved
        );
    }

    @Transactional
    public void removeSavedProject(Integer projectId) {
        if (projectId == null || projectId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project ID must be a positive integer.");
        }
        AppUser user = getCurrentUser();
        UserSavedProject existing = savedProjectRepository.findByUserIdAndProjectId(user.getUserId(), projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved project record not found."));
        savedProjectRepository.delete(existing);
    }

    @Transactional(readOnly = true)
    public List<SearchHistoryDTO> getSearchHistory() {
        AppUser user = getCurrentUser();
        List<SearchHistoryDTO> result = new ArrayList<>();
        for (UserSearchHistory item : searchHistoryRepository.findTop20ByUserIdOrderBySearchedAtDescSearchIdDesc(user.getUserId())) {
            result.add(toSearchHistoryDTO(item));
        }
        return result;
    }

    @Transactional
    public SearchHistoryDTO addSearchHistory(SearchHistoryRequest request) {
        AppUser user = getCurrentUser();
        String keyword = authService.trimToNull(request.getSearchKeyword());
        String status = authService.trimToNull(request.getFilterStatus());
        String type = authService.trimToNull(request.getFilterType());
        String location = authService.trimToNull(request.getFilterLocation());
        String year = authService.trimToNull(request.getFilterCompletionYear());

        if (keyword == null && status == null && type == null && location == null && year == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one search keyword or filter value is required.");
        }

        UserSearchHistory entry = new UserSearchHistory(
                null,
                user.getUserId(),
                keyword,
                status,
                type,
                location,
                year,
                request.getResultCount()
        );
        UserSearchHistory saved = searchHistoryRepository.saveAndFlush(entry);
        entityManager.refresh(saved);
        return toSearchHistoryDTO(saved);
    }

    @Transactional
    public void deleteSearchHistory(Integer id) {
        AppUser user = getCurrentUser();
        UserSearchHistory existing = searchHistoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Search history entry not found."));

        if (!existing.getUserId().equals(user.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to delete this entry.");
        }
        searchHistoryRepository.delete(existing);
    }

    @Transactional
    public void clearSearchHistory() {
        AppUser user = getCurrentUser();
        searchHistoryRepository.deleteByUserId(user.getUserId());
    }

    private SavedProjectDTO toSavedProjectDTO(UserSavedProject saved, Rera project) {
        return new SavedProjectDTO(
                saved.getSavedId(),
                project.getProjectId(),
                project.getProjectName(),
                project.getProjectType(),
                project.getProjectStatus(),
                project.getProposedCompletion(),
                project.getRevisedProposedCompletion(),
                project.getLandAreaSqm(),
                saved.getCreatedAt()
        );
    }

    private SearchHistoryDTO toSearchHistoryDTO(UserSearchHistory item) {
        return new SearchHistoryDTO(
                item.getSearchId(),
                item.getSearchKeyword(),
                item.getFilterStatus(),
                item.getFilterType(),
                item.getFilterLocation(),
                item.getFilterCompletionYear(),
                item.getResultCount(),
                item.getSearchedAt()
        );
    }
}
