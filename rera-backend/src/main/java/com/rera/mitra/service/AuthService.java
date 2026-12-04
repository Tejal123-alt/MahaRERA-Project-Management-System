package com.rera.mitra.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rera.mitra.dto.PreferredLocationDTO;
import com.rera.mitra.dto.RegisterRequest;
import com.rera.mitra.dto.ResidentialLocationDTO;
import com.rera.mitra.dto.UserProfileDTO;
import com.rera.mitra.entity.AppUser;
import com.rera.mitra.entity.UserPreferredLocation;
import com.rera.mitra.entity.UserResidentialLocation;
import com.rera.mitra.repository.AppUserRepository;
import com.rera.mitra.repository.UserPreferredLocationRepository;
import com.rera.mitra.repository.UserResidentialLocationRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/**
 * Service handling user registration (with optional locations), BCrypt password hashing,
 * login authentication, and safe profile conversion.
 */
@Service
public class AuthService {

    public static final List<Integer> ALLOWED_RADII_KM = Arrays.asList(5, 10, 25, 50, 100);

    private final AppUserRepository appUserRepository;
    private final UserResidentialLocationRepository residentialLocationRepository;
    private final UserPreferredLocationRepository preferredLocationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @PersistenceContext
    private EntityManager entityManager;

    public AuthService(AppUserRepository appUserRepository,
                       UserResidentialLocationRepository residentialLocationRepository,
                       UserPreferredLocationRepository preferredLocationRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager) {
        this.appUserRepository = appUserRepository;
        this.residentialLocationRepository = residentialLocationRepository;
        this.preferredLocationRepository = preferredLocationRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public UserProfileDTO registerUser(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password and confirm password do not match.");
        }

        Integer radius = request.getPreferredRadiusKm();
        if (radius == null || !ALLOWED_RADII_KM.contains(radius)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preferred radius must be 5, 10, 25, 50, or 100 km.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (appUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        AppUser user = new AppUser();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setMobileNumber(request.getMobileNumber().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setOccupation(trimToNull(request.getOccupation()));
        user.setPreferredLanguage(trimToNull(request.getPreferredLanguage()));
        user.setPreferredRadiusKm(radius);
        user.setActive(true);

        AppUser savedUser = appUserRepository.saveAndFlush(user);
        entityManager.refresh(savedUser);

        ResidentialLocationDTO residentialDto = null;
        if (request.getResidentialLocation() != null) {
            UserResidentialLocation resLoc = buildResidentialEntity(savedUser.getUserId(), request.getResidentialLocation());
            UserResidentialLocation savedRes = residentialLocationRepository.saveAndFlush(resLoc);
            entityManager.refresh(savedRes);
            residentialDto = toResidentialLocationDTO(savedRes);
        }

        List<PreferredLocationDTO> preferredDtos = new ArrayList<>();
        if (request.getPreferredLocations() != null && !request.getPreferredLocations().isEmpty()) {
            for (PreferredLocationDTO prefReq : request.getPreferredLocations()) {
                UserPreferredLocation prefEntity = buildPreferredEntity(savedUser.getUserId(), prefReq);
                UserPreferredLocation savedPref = preferredLocationRepository.saveAndFlush(prefEntity);
                entityManager.refresh(savedPref);
                preferredDtos.add(toPreferredLocationDTO(savedPref));
            }
        }

        UserProfileDTO profile = toUserProfileDTO(savedUser, residentialDto, preferredDtos);
        return profile;
    }

    public Authentication authenticate(String email, String rawPassword) {
        String normalizedEmail = email != null ? email.trim().toLowerCase() : "";
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, rawPassword)
        );

        AppUser user = appUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new DisabledException("Account is inactive.");
        }

        return authentication;
    }

    @Transactional(readOnly = true)
    public Optional<UserProfileDTO> getProfileByEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return Optional.empty();
        }
        return appUserRepository.findByEmailIgnoreCase(email.trim().toLowerCase())
                .filter(user -> Boolean.TRUE.equals(user.getActive()))
                .map(this::buildFullUserProfile);
    }

    public UserProfileDTO buildFullUserProfile(AppUser user) {
        ResidentialLocationDTO resDto = residentialLocationRepository.findByUserId(user.getUserId())
                .map(this::toResidentialLocationDTO)
                .orElse(null);

        List<PreferredLocationDTO> prefDtos = new ArrayList<>();
        for (UserPreferredLocation pref : preferredLocationRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId())) {
            prefDtos.add(toPreferredLocationDTO(pref));
        }

        return toUserProfileDTO(user, resDto, prefDtos);
    }

    public UserProfileDTO toUserProfileDTO(AppUser user,
                                           ResidentialLocationDTO residentialDto,
                                           List<PreferredLocationDTO> preferredDtos) {
        UserProfileDTO dto = new UserProfileDTO(
                user.getUserId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobileNumber(),
                user.getOccupation(),
                user.getPreferredLanguage(),
                user.getPreferredRadiusKm(),
                user.getActive(),
                user.getCreatedAt()
        );
        dto.setResidentialLocation(residentialDto);
        dto.setPreferredLocations(preferredDtos);
        return dto;
    }

    public UserResidentialLocation buildResidentialEntity(Integer userId, ResidentialLocationDTO dto) {
        String source = trimToNull(dto.getLocationSource());
        String normalizedSource = (source != null && source.equalsIgnoreCase("GPS")) ? "GPS" : "MANUAL";

        if (dto.getLatitude() != null && dto.getLongitude() == null
                || dto.getLatitude() == null && dto.getLongitude() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Both latitude and longitude must be provided together.");
        }

        UserResidentialLocation entity = new UserResidentialLocation();
        entity.setUserId(userId);
        entity.setCountry(dto.getCountry().trim());
        entity.setState(dto.getState().trim());
        entity.setDistrict(dto.getDistrict().trim());
        entity.setCity(dto.getCity().trim());
        entity.setLocality(trimToNull(dto.getLocality()));
        entity.setPincode(dto.getPincode().trim());
        entity.setLatitude(dto.getLatitude());
        entity.setLongitude(dto.getLongitude());
        entity.setLocationSource(normalizedSource);
        return entity;
    }

    public UserPreferredLocation buildPreferredEntity(Integer userId, PreferredLocationDTO dto) {
        String state = trimToNull(dto.getState());
        String district = trimToNull(dto.getDistrict());
        String city = trimToNull(dto.getCity());
        String locality = trimToNull(dto.getLocality());
        String pincode = trimToNull(dto.getPincode());

        if (state == null && district == null && city == null && locality == null && pincode == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "At least one preferred location field (state, district, city, locality, or pincode) is required.");
        }

        UserPreferredLocation entity = new UserPreferredLocation();
        entity.setUserId(userId);
        entity.setState(state);
        entity.setDistrict(district);
        entity.setCity(city);
        entity.setLocality(locality);
        entity.setPincode(pincode);
        return entity;
    }

    public ResidentialLocationDTO toResidentialLocationDTO(UserResidentialLocation entity) {
        return new ResidentialLocationDTO(
                entity.getResidentialLocationId(),
                entity.getCountry(),
                entity.getState(),
                entity.getDistrict(),
                entity.getCity(),
                entity.getLocality(),
                entity.getPincode(),
                entity.getLatitude(),
                entity.getLongitude(),
                entity.getLocationSource(),
                entity.getUpdatedAt()
        );
    }

    public PreferredLocationDTO toPreferredLocationDTO(UserPreferredLocation entity) {
        return new PreferredLocationDTO(
                entity.getPreferredLocationId(),
                entity.getState(),
                entity.getDistrict(),
                entity.getCity(),
                entity.getLocality(),
                entity.getPincode(),
                entity.getCreatedAt()
        );
    }

    public String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
