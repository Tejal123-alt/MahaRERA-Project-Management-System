package com.rera.mitra.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.rera.mitra.dto.DateComparisonDTO;
import com.rera.mitra.dto.ProjectDetailsDTO;
import com.rera.mitra.entity.ApartmentType;
import com.rera.mitra.entity.BankAccount;
import com.rera.mitra.entity.Building;
import com.rera.mitra.entity.CostDetail;
import com.rera.mitra.entity.DevelopmentWork;
import com.rera.mitra.entity.ParkingSummary;
import com.rera.mitra.entity.Professional;
import com.rera.mitra.entity.ProjectApplication;
import com.rera.mitra.entity.ProjectDocument;
import com.rera.mitra.entity.ProjectLocation;
import com.rera.mitra.entity.Promoter;
import com.rera.mitra.entity.PromoterMember;
import com.rera.mitra.entity.Rera;
import com.rera.mitra.repository.ApartmentTypeRepository;
import com.rera.mitra.repository.BankAccountRepository;
import com.rera.mitra.repository.BuildingRepository;
import com.rera.mitra.repository.CostDetailRepository;
import com.rera.mitra.repository.DevelopmentWorkRepository;
import com.rera.mitra.repository.ParkingSummaryRepository;
import com.rera.mitra.repository.ProfessionalRepository;
import com.rera.mitra.repository.ProjectApplicationRepository;
import com.rera.mitra.repository.ProjectDocumentRepository;
import com.rera.mitra.repository.ProjectLocationRepository;
import com.rera.mitra.repository.PromoterMemberRepository;
import com.rera.mitra.repository.PromoterRepository;
import com.rera.mitra.repository.ReraRepository;

@Service
public class ReraService {

    private final ReraRepository reraRepository;
    private final ProjectLocationRepository projectLocationRepository;
    private final PromoterRepository promoterRepository;
    private final ProjectApplicationRepository projectApplicationRepository;
    private final PromoterMemberRepository promoterMemberRepository;
    private final BuildingRepository buildingRepository;
    private final ApartmentTypeRepository apartmentTypeRepository;
    private final DevelopmentWorkRepository developmentWorkRepository;
    private final CostDetailRepository costDetailRepository;
    private final ProjectDocumentRepository projectDocumentRepository;
    private final ProfessionalRepository professionalRepository;
    private final ParkingSummaryRepository parkingSummaryRepository;
    private final BankAccountRepository bankAccountRepository;

    public ReraService(ReraRepository reraRepository,
                       ProjectLocationRepository projectLocationRepository,
                       PromoterRepository promoterRepository,
                       ProjectApplicationRepository projectApplicationRepository,
                       PromoterMemberRepository promoterMemberRepository,
                       BuildingRepository buildingRepository,
                       ApartmentTypeRepository apartmentTypeRepository,
                       DevelopmentWorkRepository developmentWorkRepository,
                       CostDetailRepository costDetailRepository,
                       ProjectDocumentRepository projectDocumentRepository,
                       ProfessionalRepository professionalRepository,
                       ParkingSummaryRepository parkingSummaryRepository,
                       BankAccountRepository bankAccountRepository) {
        this.reraRepository = reraRepository;
        this.projectLocationRepository = projectLocationRepository;
        this.promoterRepository = promoterRepository;
        this.projectApplicationRepository = projectApplicationRepository;
        this.promoterMemberRepository = promoterMemberRepository;
        this.buildingRepository = buildingRepository;
        this.apartmentTypeRepository = apartmentTypeRepository;
        this.developmentWorkRepository = developmentWorkRepository;
        this.costDetailRepository = costDetailRepository;
        this.projectDocumentRepository = projectDocumentRepository;
        this.professionalRepository = professionalRepository;
        this.parkingSummaryRepository = parkingSummaryRepository;
        this.bankAccountRepository = bankAccountRepository;
    }

    public List<Rera> getAllProjects() {
        return reraRepository.findAll();
    }

    public Optional<Rera> getProjectById(Integer id) {
        return reraRepository.findById(id);
    }

    /**
     * Fetches the main project and all related details for the given project ID.
     */
    public Optional<ProjectDetailsDTO> getProjectDetails(Integer projectId) {
        if (projectId == null) {
            return Optional.empty();
        }

        Optional<Rera> optionalProject = reraRepository.findById(projectId);
        if (optionalProject.isEmpty()) {
            return Optional.empty();
        }

        Rera project = optionalProject.get();

        Promoter promoter = null;
        List<PromoterMember> promoterMembers = new ArrayList<>();
        if (project.getPromoterId() != null) {
            promoter = promoterRepository.findById(project.getPromoterId()).orElse(null);
            if (promoter != null && promoter.getPromoterId() != null) {
                promoterMembers = promoterMemberRepository.findByPromoterId(promoter.getPromoterId());
            }
        }

        ProjectApplication application = null;
        if (project.getApplicationId() != null) {
            application = projectApplicationRepository.findById(project.getApplicationId()).orElse(null);
        }

        ProjectLocation location = projectLocationRepository.findByProjectId(projectId).orElse(null);
        List<Building> buildings = buildingRepository.findByProjectId(projectId);
        List<ApartmentType> apartmentTypes = apartmentTypeRepository.findByProjectId(projectId);
        List<DevelopmentWork> developmentWorks = developmentWorkRepository.findByProjectId(projectId);
        List<CostDetail> costDetails = costDetailRepository.findByProjectId(projectId);
        List<ProjectDocument> documents = projectDocumentRepository.findByProjectId(projectId);
        List<Professional> professionals = professionalRepository.findByProjectId(projectId);
        List<ParkingSummary> parkingSummaries = parkingSummaryRepository.findByProjectId(projectId);
        List<BankAccount> bankAccounts = bankAccountRepository.findByProjectId(projectId);

        ProjectDetailsDTO details = new ProjectDetailsDTO(
                project,
                promoter,
                location,
                application,
                promoterMembers,
                buildings,
                apartmentTypes,
                developmentWorks,
                costDetails,
                documents,
                professionals,
                parkingSummaries,
                bankAccounts
        );

        return Optional.of(details);
    }

    /**
     * Compares a builder-provided possession date against the project's recorded MahaRERA dates.
     */
    public Optional<DateComparisonDTO> comparePossessionDates(Integer projectId, LocalDate builderDate) {
        if (projectId == null) {
            return Optional.empty();
        }

        Optional<Rera> optionalProject = reraRepository.findById(projectId);
        if (optionalProject.isEmpty()) {
            return Optional.empty();
        }

        Rera project = optionalProject.get();
        LocalDate proposed = project.getProposedCompletion();
        LocalDate revised = project.getRevisedProposedCompletion();
        LocalDate officialReraDate = revised != null ? revised : proposed;

        boolean reraExtended = false;
        long reraExtensionDays = 0L;
        if (proposed != null && revised != null && revised.isAfter(proposed)) {
            reraExtended = true;
            reraExtensionDays = ChronoUnit.DAYS.between(proposed, revised);
        }

        Long differenceDays = null;
        String status;
        String message;

        if (officialReraDate == null) {
            status = "NO_RERA_DATE";
            message = "No official RERA completion date is recorded for this project.";
        } else if (builderDate == null) {
            status = "NO_BUILDER_DATE";
            message = "Please provide a builder possession date to compare.";
        } else {
            differenceDays = ChronoUnit.DAYS.between(officialReraDate, builderDate);
            if (differenceDays == 0) {
                status = "MATCH";
                message = "Builder-provided possession date matches the official MahaRERA date.";
            } else if (differenceDays < 0) {
                long daysEarlier = Math.abs(differenceDays);
                status = "EARLIER_THAN_RERA";
                message = "Builder-provided date is " + daysEarlier
                        + " day(s) earlier than the official MahaRERA date. Verify written agreement terms carefully.";
            } else {
                status = "LATER_THAN_RERA";
                message = "Builder-provided date is " + differenceDays
                        + " day(s) later than the official MahaRERA date.";
            }
        }

        DateComparisonDTO dto = new DateComparisonDTO(
                project.getProjectId(),
                project.getProjectName(),
                project.getProjectStatus(),
                project.getOriginalProposedCompletion(),
                proposed,
                revised,
                project.getActualCompletion(),
                officialReraDate,
                builderDate,
                differenceDays,
                status,
                message,
                reraExtended,
                reraExtensionDays
        );

        return Optional.of(dto);
    }
}
