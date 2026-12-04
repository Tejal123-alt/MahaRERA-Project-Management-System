// Spring Boot API URL
const API_URL = "http://localhost:8082/api/projects";

// Representative residential architecture thumbnails (illustrative imagery only)
const REPRESENTATIVE_PROJECT_IMAGES = [
    "https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80"
];

// Store basic project records for the listing and search
let allProjects = [];

// Cache complete project details by projectId to avoid redundant API calls
const projectDetailsCache = {};

// Store Buyer Due Diligence reviewed checkboxes per projectId in session memory only
const dueDiligenceReviewedState = {};

// Store Builder vs RERA Verification form inputs and results per projectId in session memory only
const builderVerificationState = {};

// Save & Side-by-Side Compare configuration and state
const SAVED_PROJECTS_STORAGE_KEY = "rera_mitra_saved_project_ids";
const MIN_COMPARE_PROJECTS = 2;
const MAX_COMPARE_PROJECTS = 4;
let savedProjectIds = [];
let invalidSavedIdsCount = 0;
let selectedCompareIds = [];

// Load projects when the Projects page opens
$(document).ready(function () {

    savedProjectIds = loadSavedProjectIds();

    if ($("#projectContainer").length > 0) {
        loadProjects();
    }

    // Search and filter projects client-side
    $("#searchInput, #completionBeforeFilter").on("input change", function () {
        applyProjectFilters();
    });

    $("#statusFilter, #typeFilter, #completionYearFilter").on("change", function () {
        applyProjectFilters();
    });

    $("#resetFiltersBtn").on("click", function () {
        resetProjectFilters();
    });

    // Compare builder vs. RERA possession date from main comparison panel
    $("#compareDatesBtn").on("click", function () {
        const projectId = $("#compareProjectSelect").val();
        const builderDate = $("#builderDateInput").val();
        fetchDateComparison(projectId, builderDate, $("#comparisonResult"));
    });

    // Reset modal scroll position when switching tabs
    $("#modalProjectBody").on("shown.bs.tab", "button[data-bs-toggle='tab']", function () {
        $("#modalProjectBody").scrollTop(0);
    });

    // Buyer Due Diligence item review checkbox handler (scoped to projectId)
    $("#modalProjectBody").on("change", ".dd-item-checkbox", function () {
        const projectId = Number($(this).data("project-id"));
        const itemId = String($(this).data("item-id"));
        if (!dueDiligenceReviewedState[projectId]) {
            dueDiligenceReviewedState[projectId] = {};
        }
        dueDiligenceReviewedState[projectId][itemId] = $(this).is(":checked");
        $(this).closest(".dd-item").toggleClass("dd-item-reviewed", $(this).is(":checked"));
        updateDueDiligenceProgress(projectId);
    });

    // Reset Buyer Due Diligence checklist for the active project
    $("#modalProjectBody").on("click", "#resetDueDiligenceBtn", function () {
        const projectId = Number($(this).data("project-id"));
        dueDiligenceReviewedState[projectId] = {};
        $("#tab-due-diligence .dd-item-checkbox").prop("checked", false);
        $("#tab-due-diligence .dd-item").removeClass("dd-item-reviewed");
        updateDueDiligenceProgress(projectId);
    });

    // Update expand/collapse hint text on category toggle
    $("#modalProjectBody").on("shown.bs.collapse hidden.bs.collapse", ".dd-category-collapse", function (e) {
        const $btn = $("[data-bs-target='#" + e.target.id + "']");
        const isShown = $(e.target).hasClass("show");
        $btn.find(".dd-toggle-hint").text(isShown ? "Collapse" : "Expand");
    });

    // Builder vs RERA Verification actions (scoped to projectId)
    $("#modalProjectBody").on("click", "#bvCompareBtn", function () {
        const projectId = Number($(this).data("project-id"));
        runBuilderVsReraVerification(projectId);
    });

    $("#modalProjectBody").on("click", "#bvClearBtn", function () {
        const projectId = Number($(this).data("project-id"));
        clearBuilderVsReraForm(projectId);
    });

    // Save or remove project from Saved Projects (localStorage stores IDs only)
    $(document).on("click", ".save-project-btn, .remove-saved-btn", function () {
        const projectId = Number($(this).data("project-id"));
        toggleSavedProject(projectId);
    });

    $("#clearSavedBtn").on("click", function () {
        savedProjectIds = [];
        invalidSavedIdsCount = 0;
        persistSavedProjectIds(savedProjectIds);
        syncCardControlsState();
        renderSavedProjects();
    });

    // Select or deselect project for side-by-side comparison (2 to 4 projects)
    $(document).on("change", ".compare-toggle-checkbox", function () {
        const projectId = Number($(this).data("project-id"));
        const wantsSelected = $(this).is(":checked");
        const handled = toggleCompareSelection(projectId, wantsSelected);
        if (!handled) {
            $(this).prop("checked", false);
        }
    });

    $("#clearCompareBtn").on("click", function () {
        clearCompareSelection();
    });

    $("#compareSelectedBtn").on("click", function () {
        loadAndRenderSideBySideComparison();
    });

    $("#closeComparisonBtn").on("click", function () {
        $("#sideBySideComparisonSection").addClass("d-none");
    });

    $(document).on("click", ".remove-compare-col-btn", function () {
        const projectId = Number($(this).data("project-id"));
        toggleCompareSelection(projectId, false);
        if (selectedCompareIds.length >= MIN_COMPARE_PROJECTS) {
            loadAndRenderSideBySideComparison();
        } else {
            $("#sideBySideComparisonSection").addClass("d-none");
        }
    });
});


// Fetch all projects from Spring Boot
function loadProjects() {

    $("#projectContainer").html(
        '<div class="col-12 text-center">Loading projects...</div>'
    );

    $.ajax({
        url: API_URL,
        method: "GET",
        dataType: "json",

        success: function (projects) {
            allProjects = projects;
            reconcileSavedProjects(allProjects);
            populateProjectFilterOptions(allProjects);
            displayProjects(allProjects);
            renderSavedProjects();
            updateCompareToolbar();
            populateCompareSelect(allProjects);
        },

        error: function (xhr) {
            $("#projectCount").text("Unable to load");

            $("#projectContainer").html(
                '<div class="col-12 text-center text-danger">' +
                'Unable to load projects. Please check whether the backend is running.' +
                '</div>'
            );

            console.error("API Error:", xhr);
        }
    });
}


// Populate dropdown filter options dynamically from loaded projects
function populateProjectFilterOptions(projects) {
    populateDistinctSelect("#statusFilter", "All Statuses", projects.map(function (p) {
        return p.projectStatus;
    }));
    populateDistinctSelect("#typeFilter", "All Types", projects.map(function (p) {
        return p.projectType;
    }));
    populateDistinctSelect("#completionYearFilter", "All Years", projects.map(function (p) {
        const dateStr = p.revisedProposedCompletion || p.proposedCompletion;
        return dateStr ? String(dateStr).substring(0, 4) : null;
    }));
}

function populateDistinctSelect(selector, defaultLabel, values) {
    const $select = $(selector);
    if ($select.length === 0) {
        return;
    }

    const uniqueValues = [];
    values.forEach(function (val) {
        if (val !== null && val !== undefined) {
            const trimmed = String(val).trim();
            if (trimmed !== "" && uniqueValues.indexOf(trimmed) === -1) {
                uniqueValues.push(trimmed);
            }
        }
    });
    uniqueValues.sort();

    let options = `<option value="">${escapeHTML(defaultLabel)}</option>`;
    uniqueValues.forEach(function (val) {
        options += `<option value="${escapeHTML(val)}">${escapeHTML(val)}</option>`;
    });
    $select.html(options);
}

// Combine search input and all selected filters on allProjects
function applyProjectFilters() {
    const searchText = ($("#searchInput").val() || "").trim().toLowerCase();
    const selectedStatus = ($("#statusFilter").val() || "").trim().toLowerCase();
    const selectedType = ($("#typeFilter").val() || "").trim().toLowerCase();
    const selectedYear = ($("#completionYearFilter").val() || "").trim();
    const selectedBeforeDate = ($("#completionBeforeFilter").val() || "").trim();

    const filteredProjects = allProjects.filter(function (project) {
        const name = (project.projectName || "").toLowerCase();
        const status = (project.projectStatus || "").toLowerCase();
        const type = (project.projectType || "").toLowerCase();
        const plot = (project.plotSurveyCts || "").toLowerCase();
        const effectiveDate = project.revisedProposedCompletion || project.proposedCompletion || "";

        if (searchText !== "" &&
            !name.includes(searchText) &&
            !status.includes(searchText) &&
            !type.includes(searchText) &&
            !plot.includes(searchText)) {
            return false;
        }

        if (selectedStatus !== "" && status !== selectedStatus) {
            return false;
        }

        if (selectedType !== "" && type !== selectedType) {
            return false;
        }

        if (selectedYear !== "" && !String(effectiveDate).startsWith(selectedYear)) {
            return false;
        }

        if (selectedBeforeDate !== "") {
            if (!effectiveDate || String(effectiveDate) > selectedBeforeDate) {
                return false;
            }
        }

        return true;
    });

    displayProjects(filteredProjects);
}

// Clear search and all filter controls
function resetProjectFilters() {
    $("#searchInput").val("");
    $("#statusFilter").val("");
    $("#typeFilter").val("");
    $("#completionYearFilter").val("");
    $("#completionBeforeFilter").val("");
    displayProjects(allProjects);
}


// Display project cards
function displayProjects(projects) {

    $("#projectCount").text(projects.length + (projects.length === 1 ? " Project" : " Projects"));

    if (projects.length === 0) {
        $("#projectContainer").html(
            '<div class="col-12">' +
            '<div class="details-empty-state text-center py-4">' +
            'No projects match the selected search or filter criteria. Try adjusting or resetting the filters.' +
            '</div>' +
            '</div>'
        );
        return;
    }

    let cards = "";

    projects.forEach(function (project) {

        const id = Number(project.projectId);
        const projectName = escapeHTML(project.projectName || "Unnamed Project");
        const projectStatus = escapeHTML(project.projectStatus || "Not available");
        const projectType = escapeHTML(project.projectType || "Not available");
        const projectArea = project.landAreaSqm ?? "Not available";
        const projectDate = formatDate(
            project.revisedProposedCompletion || project.proposedCompletion
        );
        const imageUrl = getProjectRepresentativeImage(id);
        const isSaved = savedProjectIds.indexOf(id) !== -1;
        const isSelectedForCompare = selectedCompareIds.indexOf(id) !== -1;

        cards += `
            <div class="col-md-6 col-lg-4">
                <div class="project-card" data-project-id="${id}">
                    <div class="project-card-media">
                        <img src="${imageUrl}"
                             alt="Representative residential architecture illustration for ${projectName}"
                             loading="lazy"
                             onerror="this.remove();">
                        <span class="project-card-media-label">Representative imagery</span>
                    </div>

                    <div class="project-card-body">
                        <span class="status-badge">${projectStatus}</span>

                        <h5 class="mt-3 mb-2">${projectName}</h5>

                        <p class="project-info">
                            <strong>Project Type:</strong> ${projectType}
                        </p>

                        <p class="project-info">
                            <strong>Land Area:</strong> ${projectArea} sqm
                        </p>

                        <p class="project-info mb-3">
                            <strong>Proposed Completion:</strong> ${projectDate}
                        </p>

                        <div class="project-card-actions">
                            <div class="project-card-secondary-actions">
                                <button type="button"
                                        class="save-project-btn ${isSaved ? "saved" : ""}"
                                        data-project-id="${id}"
                                        aria-pressed="${isSaved ? "true" : "false"}">
                                    ${isSaved ? "Saved" : "Save Project"}
                                </button>
                                <label class="compare-toggle-label ${isSelectedForCompare ? "selected" : ""}">
                                    <input type="checkbox"
                                           class="compare-toggle-checkbox"
                                           data-project-id="${id}"
                                           ${isSelectedForCompare ? "checked" : ""}>
                                    <span>${isSelectedForCompare ? "Selected" : "Compare"}</span>
                                </label>
                            </div>
                            <button class="details-btn"
                                onclick="showProjectDetails(${id})">
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    $("#projectContainer").html(cards);
}


// Fetch complete project details from GET /api/projects/{id}/details and show in modal
function showProjectDetails(projectId) {

    const id = Number(projectId);
    const cachedProject = allProjects.find(function (item) {
        return Number(item.projectId) === id;
    });

    const modalEl = document.getElementById("projectModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

    if (projectDetailsCache[id]) {
        renderProjectDetailsModal(projectDetailsCache[id]);
        modal.show();
        return;
    }

    $("#modalProjectName").text(
        (cachedProject && cachedProject.projectName) ? cachedProject.projectName : "Project Details"
    );
    $("#modalProjectSubtitle").text("Loading complete RERA project details...");
    $("#modalProjectBody").html(
        '<div class="text-center py-4">' +
        '<div class="spinner-border text-primary" role="status" aria-hidden="true"></div>' +
        '<p class="mt-2 mb-0 text-muted">Fetching project details...</p>' +
        '</div>'
    );

    modal.show();

    $.ajax({
        url: API_URL + "/" + id + "/details",
        method: "GET",
        dataType: "json",

        success: function (details) {
            projectDetailsCache[id] = details;
            renderProjectDetailsModal(details);
        },

        error: function (xhr) {
            $("#modalProjectSubtitle").text("Unable to load details");
            $("#modalProjectBody").html(
                '<div class="alert alert-danger mb-0">' +
                'Unable to load complete project details. Please check whether the backend is running.' +
                '</div>'
            );
            console.error("Project Details API Error:", xhr);
        }
    });
}


// Render complete ProjectDetailsDTO inside the Bootstrap modal
function renderProjectDetailsModal(details) {

    const project = details.project || {};
    const application = details.application || {};

    $("#modalProjectName").text(project.projectName || "Project Details");

    const subtitleParts = [];
    if (project.projectId) {
        subtitleParts.push("Project ID: " + project.projectId);
    }
    if (application.applicationNumber) {
        subtitleParts.push("Application No: " + application.applicationNumber);
    }
    if (project.projectStatus) {
        subtitleParts.push("Status: " + project.projectStatus);
    }
    $("#modalProjectSubtitle").text(subtitleParts.join(" | "));

    const overviewHtml = buildOverviewTab(details);
    const officialVerifyHtml = buildOfficialVerificationTab(details);
    const understandHtml = buildUnderstandProjectTab(details);
    const timelineRiskHtml = buildTimelineRiskTab(details);
    const dueDiligenceHtml = buildDueDiligenceTab(details);
    const builderVerifyHtml = buildBuilderVerificationTab(details);
    const promoterLocationHtml = buildPromoterLocationTab(details);
    const buildingsUnitsHtml = buildBuildingsUnitsTab(details);
    const progressCostsHtml = buildProgressCostsTab(details);
    const docsTeamHtml = buildDocumentsTeamTab(details);

    const content = `
        <div class="details-tabs-wrapper mb-3">
            <ul class="nav nav-tabs details-tabs" role="tablist" aria-label="Project detail sections">
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-overview" class="nav-link active" data-bs-toggle="tab"
                            data-bs-target="#tab-overview" type="button" role="tab"
                            aria-controls="tab-overview" aria-selected="true">
                        Overview
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-official-verify" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-official-verify" type="button" role="tab"
                            aria-controls="tab-official-verify" aria-selected="false">
                        Official Verification &amp; Documents
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-understand-project" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-understand-project" type="button" role="tab"
                            aria-controls="tab-understand-project" aria-selected="false">
                        Understand This Project
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-timeline-risk" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-timeline-risk" type="button" role="tab"
                            aria-controls="tab-timeline-risk" aria-selected="false">
                        Timeline &amp; Risk Tracker
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-due-diligence" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-due-diligence" type="button" role="tab"
                            aria-controls="tab-due-diligence" aria-selected="false">
                        Buyer Due Diligence
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-builder-verify" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-builder-verify" type="button" role="tab"
                            aria-controls="tab-builder-verify" aria-selected="false">
                        Builder vs RERA Verification
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-promoter-location" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-promoter-location" type="button" role="tab"
                            aria-controls="tab-promoter-location" aria-selected="false">
                        Location &amp; Promoter
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-buildings-units" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-buildings-units" type="button" role="tab"
                            aria-controls="tab-buildings-units" aria-selected="false">
                        Buildings &amp; Units
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-progress-costs" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-progress-costs" type="button" role="tab"
                            aria-controls="tab-progress-costs" aria-selected="false">
                        Progress &amp; Costs
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button id="tab-btn-docs-team" class="nav-link" data-bs-toggle="tab"
                            data-bs-target="#tab-docs-team" type="button" role="tab"
                            aria-controls="tab-docs-team" aria-selected="false">
                        Documents &amp; Team
                    </button>
                </li>
            </ul>
        </div>

        <div class="tab-content">
            <div class="tab-pane fade show active" id="tab-overview" role="tabpanel" aria-labelledby="tab-btn-overview">
                ${overviewHtml}
            </div>
            <div class="tab-pane fade" id="tab-official-verify" role="tabpanel" aria-labelledby="tab-btn-official-verify">
                ${officialVerifyHtml}
            </div>
            <div class="tab-pane fade" id="tab-understand-project" role="tabpanel" aria-labelledby="tab-btn-understand-project">
                ${understandHtml}
            </div>
            <div class="tab-pane fade" id="tab-timeline-risk" role="tabpanel" aria-labelledby="tab-btn-timeline-risk">
                ${timelineRiskHtml}
            </div>
            <div class="tab-pane fade" id="tab-due-diligence" role="tabpanel" aria-labelledby="tab-btn-due-diligence">
                ${dueDiligenceHtml}
            </div>
            <div class="tab-pane fade" id="tab-builder-verify" role="tabpanel" aria-labelledby="tab-btn-builder-verify">
                ${builderVerifyHtml}
            </div>
            <div class="tab-pane fade" id="tab-promoter-location" role="tabpanel" aria-labelledby="tab-btn-promoter-location">
                ${promoterLocationHtml}
            </div>
            <div class="tab-pane fade" id="tab-buildings-units" role="tabpanel" aria-labelledby="tab-btn-buildings-units">
                ${buildingsUnitsHtml}
            </div>
            <div class="tab-pane fade" id="tab-progress-costs" role="tabpanel" aria-labelledby="tab-btn-progress-costs">
                ${progressCostsHtml}
            </div>
            <div class="tab-pane fade" id="tab-docs-team" role="tabpanel" aria-labelledby="tab-btn-docs-team">
                ${docsTeamHtml}
            </div>
        </div>
    `;

    $("#modalProjectBody").html(content);
    $("#modalProjectBody").scrollTop(0);
}


const MAHARERA_OFFICIAL_HOME_URL = "https://maharera.maharashtra.gov.in/";
const MAHARERA_PUBLIC_SEARCH_URL = "https://maharerait.maharashtra.gov.in/";

function getUsableDocumentUrl(doc) {
    if (!doc) {
        return null;
    }
    const candidates = [doc.documentUrl, doc.fileUrl, doc.url, doc.downloadUrl];
    for (let i = 0; i < candidates.length; i += 1) {
        const candidate = candidates[i];
        if (typeof candidate === "string") {
            const trimmed = candidate.trim();
            if (/^https?:\/\/\S+$/i.test(trimmed)) {
                return trimmed;
            }
        }
    }
    return null;
}

function buildOfficialVerificationTab(details) {
    const project = details.project || {};
    const promoter = details.promoter || {};
    const application = details.application || {};
    const documents = details.documents || [];

    const appIdText = application.applicationNumber || "Not available";
    const completionDatesText = "Proposed: " + formatDate(project.proposedCompletion) +
        " | Revised: " + formatDate(project.revisedProposedCompletion);

    let documentsSectionHtml = "";
    if (documents.length === 0) {
        documentsSectionHtml = renderEmptyState(
            "No project document records are stored in RERA Mitra for this project. Search the project on the official MahaRERA portal to inspect uploaded documents."
        );
    } else {
        const docCardsHtml = documents.map(function (doc) {
            const docName = (doc.documentName && doc.documentName !== doc.documentType)
                ? (doc.documentType + " — " + doc.documentName)
                : (doc.documentType || doc.documentName || "Project Document");
            const usableUrl = getUsableDocumentUrl(doc);

            const refParts = [];
            if (doc.projectDocumentId !== null && doc.projectDocumentId !== undefined) {
                refParts.push("Record ID: #" + doc.projectDocumentId);
            }
            if (doc.sourceDocumentId !== null && doc.sourceDocumentId !== undefined) {
                refParts.push("Source PDF Ref: #" + doc.sourceDocumentId);
            }
            if (doc.issueDate) {
                refParts.push("Issued: " + formatDate(doc.issueDate));
            }
            if (doc.expiryDate) {
                refParts.push("Expires: " + formatDate(doc.expiryDate));
            }

            const accessHtml = usableUrl
                ? `<div class="mt-auto pt-2">
                       <a href="${escapeAttr(usableUrl)}" target="_blank" rel="noopener noreferrer"
                          class="btn primary-btn btn-sm w-100">
                           Open Document
                       </a>
                   </div>`
                : `<div class="official-doc-access-note">
                       Document reference recorded, but online file access is not available.
                   </div>`;

            return `
                <div class="col-md-6">
                    <div class="official-doc-card">
                        <div class="d-flex justify-content-between align-items-start gap-2">
                            <h6 class="fw-bold mb-0" style="color: var(--rm-primary);">${escapeHTML(docName)}</h6>
                            ${renderStatusBadge(doc.documentStatus)}
                        </div>
                        <div class="official-doc-meta">
                            ${escapeHTML(refParts.length > 0 ? refParts.join(" | ") : "No internal reference number")}
                        </div>
                        ${accessHtml}
                    </div>
                </div>
            `;
        }).join("");

        documentsSectionHtml = `<div class="row g-3">${docCardsHtml}</div>`;
    }

    return `
        <div class="official-verify-panel">
            <div class="details-section-title">Verify on Official MahaRERA</div>
            <p class="small text-muted mb-3">
                RERA Mitra does not perform live verification against MahaRERA servers, and the stored MahaRERA Application Number
                cannot generate a direct project deep link on its own. Use the identifiers below to search the official portal directly.
            </p>

            <div class="row g-3 mb-3">
                ${renderField("col-md-6", "Project Name", project.projectName)}
                ${renderField("col-md-6", "MahaRERA Application Number", appIdText)}
                ${renderField("col-md-6", "Promoter Name", promoter.promoterName)}
                ${renderFieldHtml("col-md-6", "Project Status", renderStatusBadge(project.projectStatus))}
                ${renderField("col-md-8", "Recorded Completion Dates", completionDatesText)}
                ${renderField("col-md-4", "Source Document Reference",
                    (project.sourceDocumentId !== null && project.sourceDocumentId !== undefined)
                        ? ("Source Ref #" + project.sourceDocumentId)
                        : "Not available")}
            </div>

            <div class="d-flex flex-wrap gap-2">
                <a href="${MAHARERA_PUBLIC_SEARCH_URL}" target="_blank" rel="noopener noreferrer"
                   class="btn primary-btn btn-sm px-3">
                    Open MahaRERA Project Search Portal
                </a>
                <a href="${MAHARERA_OFFICIAL_HOME_URL}" target="_blank" rel="noopener noreferrer"
                   class="btn btn-outline-secondary btn-sm px-3">
                    Open Official MahaRERA Website
                </a>
            </div>
        </div>

        <div class="details-section-card">
            <div class="details-section-title">Project Document Access (${documents.length} Recorded)</div>
            <p class="small text-muted mb-3">
                Document rows below reflect metadata stored in RERA Mitra. Current database records store internal PDF references
                (such as <code>source_document_id</code>) without public download URLs, so original PDFs must be opened on the official MahaRERA portal.
            </p>
            ${documentsSectionHtml}
        </div>

        <div class="details-section-card mb-0">
            <div class="details-section-title">Homebuyer Verification Guidance</div>
            <div class="verify-guidance-grid mb-3">
                <div class="verify-guidance-box">
                    <h6>1. Stored in RERA Mitra</h6>
                    <p class="mb-0">
                        Project summary fields, completion dates, promoter details, building/unit tables, and document metadata lists
                        from the current database snapshot.
                    </p>
                </div>
                <div class="verify-guidance-box">
                    <h6>2. Directly Openable Documents</h6>
                    <p class="mb-0">
                        Currently none of the stored document records contain an online file URL or served file endpoint. No fake download links are shown.
                    </p>
                </div>
                <div class="verify-guidance-box">
                    <h6>3. Verify on Official MahaRERA</h6>
                    <p class="mb-0">
                        Search by Project Name, Promoter Name, or Application Number on the official portal to inspect live certificates,
                        QPRs, extensions, and complaints.
                    </p>
                </div>
            </div>

            <ol class="understand-question-list">
                <li>Search for <strong>${escapeHTML(project.projectName || "this project")}</strong> on the official MahaRERA portal (<code>maharerait.maharashtra.gov.in</code>).</li>
                <li>Match the MahaRERA application/registration details and promoter name (<strong>${escapeHTML(promoter.promoterName)}</strong>).</li>
                <li>Check the currently registered completion date, approved extensions, and quarterly progress updates.</li>
                <li>Review original certificates (Commencement Certificate, Layout Approval, Building Plan/IOD, Title Report, Encumbrances, Form B, and professional forms).</li>
                <li>Independently confirm approvals, litigations, and payment terms before booking.</li>
            </ol>
        </div>
    `;
}


// Deterministic buyer-friendly explanations for known MahaRERA document types
const DOCUMENT_EXPLANATIONS = {
    "pan card": {
        what: "Tax identification card recorded for the promoter or project entity.",
        why: "Helps verify the legal identity of the entity collecting payments and filing under MahaRERA."
    },
    "legal title report": {
        what: "A lawyer's report summarizing who owns the land and how ownership passed to the current landowner or promoter.",
        why: "Helps confirm whether the seller has clear legal rights to build and transfer flats on the land."
    },
    "encumbrance details": {
        what: "A disclosure of any loans, mortgages, charges, or legal claims tied to the project land.",
        why: "Shows whether banks or lenders hold security over the property that buyers should check before purchase."
    },
    "layout approval": {
        what: "Planning-authority approval showing how the overall plot, internal roads, open spaces, and building footprints are laid out.",
        why: "Lets you verify that the promised open spaces, approach roads, and tower positions match sanctioned plans."
    },
    "allotment letter / agreement": {
        what: "Sample format of the Allotment Letter and Agreement for Sale that the builder uses for homebuyers.",
        why: "Lets you review standard payment, possession, and cancellation clauses before signing."
    },
    "form b": {
        what: "Promoter's formal declaration under MahaRERA confirming legal title, encumbrance disclosure, and completion commitments.",
        why: "Records the promoter's signed undertakings submitted with the registration filing."
    },
    "architect form 1": {
        what: "Architect's certificate reporting the stage of structural and architectural progress on site.",
        why: "Gives an architect-signed snapshot of construction progress at the time of that filing."
    },
    "architect form 4": {
        what: "Architect's certificate typically issued upon completion of a building or project.",
        why: "Useful for checking whether completion certification has been filed when a project claims completion."
    },
    "ca form 3": {
        what: "Chartered Accountant's certificate summarizing estimated project cost, incurred expenditure, and money withdrawn.",
        why: "Helps buyers see whether funds are tracked against construction stages."
    },
    "ca form 5": {
        what: "Annual audit statement of project accounts certified by a Chartered Accountant.",
        why: "Summarizes annual financial inflows and project spending in a regulated format."
    },
    "engineer form 2": {
        what: "Site engineer's certificate estimating the cost incurred on construction and internal development works.",
        why: "Shows engineering-level cost progress alongside physical site work."
    },
    "commencement certificate": {
        what: "Permission from the local municipal or planning authority allowing construction to begin.",
        why: "One of the core approvals buyers verify to ensure building work is authorized up to the relevant floors."
    },
    "building plan approval / iod": {
        what: "Sanctioned floor-by-floor building plan or Intimation of Disapproval (IOD) issued by the local authority.",
        why: "Helps verify approved floors, flat layouts, and building dimensions against what is marketed."
    }
};

function explainProjectDocument(doc) {
    const typeKey = normalizeCompareText(doc.documentType);
    if (typeKey && DOCUMENT_EXPLANATIONS[typeKey]) {
        return DOCUMENT_EXPLANATIONS[typeKey];
    }
    return {
        what: "Additional project document. Review the original record to understand its purpose.",
        why: "Inspect the original file on the official MahaRERA portal to see how it relates to your unit or building."
    };
}

function buildUnderstandProjectTab(details) {
    const project = details.project || {};
    const projectId = Number(project.projectId);
    const promoter = details.promoter;
    const location = details.location;
    const buildings = details.buildings || [];
    const apartmentTypes = details.apartmentTypes || [];
    const developmentWorks = details.developmentWorks || [];
    const costDetails = details.costDetails || [];
    const documents = details.documents || [];
    const bankAccounts = details.bankAccounts || [];

    const imgUrl = getProjectRepresentativeImage(projectId);

    const locationText = location
        ? formatAddressParts([location.locality, location.taluka, location.district, location.state, location.pincode])
        : "Not available";

    let totalUnits = 0;
    let bookedUnits = 0;
    let hasUnitCounts = false;
    apartmentTypes.forEach(function (u) {
        if (typeof u.apartmentCount === "number") {
            totalUnits += u.apartmentCount;
            hasUnitCounts = true;
        }
        if (typeof u.bookedApartmentCount === "number") {
            bookedUnits += u.bookedApartmentCount;
        }
    });

    const buildingCountText = (project.totalBuildingCount !== null && project.totalBuildingCount !== undefined)
        ? (project.totalBuildingCount + " building(s)")
        : (buildings.length > 0 ? (buildings.length + " building record(s)") : "Not available");

    const apartmentSummaryText = apartmentTypes.length > 0
        ? (apartmentTypes.length + " unit type configuration(s)" +
           (hasUnitCounts ? (" totalling " + totalUnits + " units (" + bookedUnits + " recorded as booked)") : ""))
        : "Not available";

    const promoterText = promoter
        ? (promoter.promoterName + (promoter.organizationType ? (" (" + promoter.organizationType + ")") : ""))
        : "Not available";

    // Section B: Important Things to Understand (only fields available for this project)
    const conceptCards = [];

    if (project.proposedCompletion) {
        conceptCards.push({
            title: "Proposed Completion Date (" + formatDate(project.proposedCompletion) + ")",
            body: "This is the target completion date initially recorded in the project filing. Homebuyers use it as a baseline to compare later schedule changes."
        });
    }
    if (project.revisedProposedCompletion) {
        conceptCards.push({
            title: "Revised Completion Date (" + formatDate(project.revisedProposedCompletion) + ")",
            body: "This is the updated completion target recorded in MahaRERA. When it is later than the initial proposed date, the project timeline was extended."
        });
    }
    if (project.landAreaSqm !== null && project.landAreaSqm !== undefined) {
        conceptCards.push({
            title: "Land Area (" + project.landAreaSqm + " sqm)",
            body: "The total plot size declared for the project. Comparing land area with open space (" +
                  (project.recreationalOpenSpaceSqm !== null && project.recreationalOpenSpaceSqm !== undefined
                      ? (project.recreationalOpenSpaceSqm + " sqm")
                      : "Not available") + ") helps you understand how crowded or open the layout may be."
        });
    }
    if (project.totalBuildingCount !== null && project.totalBuildingCount !== undefined) {
        conceptCards.push({
            title: "Number of Buildings (" + project.totalBuildingCount + ")",
            body: "Shows how many towers or wings are planned. Sanctioned buildings (" +
                  (project.sanctionedBuildingCount ?? "Not available") + ") already have plan approval, while proposed-not-sanctioned buildings (" +
                  (project.proposedNotSanctionedBuildingCount ?? "Not available") + ") may still await permission."
        });
    }
    if (project.proposedFsiBuildupSqm !== null || project.approvedFsiBuildupSqm !== null || project.totalFsi !== null) {
        conceptCards.push({
            title: "Floor Space Index (FSI)",
            body: "FSI determines how much total built-up floor area is allowed on the plot. Here, approved FSI built-up area is " +
                  formatArea(project.approvedFsiBuildupSqm) + " and total FSI is " + formatArea(project.totalFsi) + "."
        });
    }
    if (developmentWorks.length > 0) {
        conceptCards.push({
            title: "Development Work (" + developmentWorks.length + " recorded items)",
            body: "Lists internal infrastructure and amenities such as water supply, roads, and sewerage along with the progress figures recorded in this dataset."
        });
    }
    if (bankAccounts.length > 0) {
        conceptCards.push({
            title: "Designated Bank Account (" + (bankAccounts[0].bankName || "Recorded") + ")",
            body: "MahaRERA requires promoters to disclose a designated project bank account for buyer collections. Listing a bank account record alone does not confirm financial safety."
        });
    }
    if (documents.length > 0) {
        conceptCards.push({
            title: "Project Documents (" + documents.length + " records)",
            body: "Shows document titles and database upload labels from the filing. Being listed in the database does not prove a document is legally valid or approved."
        });
    }

    const conceptsHtml = conceptCards.length > 0
        ? `<div class="row g-3">${conceptCards.map(function (card) {
            return `
                <div class="col-md-6">
                    <div class="understand-concept-card">
                        <h6>${escapeHTML(card.title)}</h6>
                        <p>${escapeHTML(card.body)}</p>
                    </div>
                </div>
            `;
        }).join("")}</div>`
        : renderEmptyState("No additional technical fields are available to explain for this project.");

    // Section C: Understand Project Documents
    let docsExplainHtml = "";
    if (documents.length === 0) {
        docsExplainHtml = renderEmptyState(
            "No project document records are available in this database response. Missing entries here do not prove non-compliance; verify uploaded certificates directly on the official MahaRERA portal."
        );
    } else {
        const docCards = documents.map(function (doc) {
            const exp = explainProjectDocument(doc);
            const title = (doc.documentName && doc.documentName !== doc.documentType)
                ? (doc.documentType + " — " + doc.documentName)
                : (doc.documentType || doc.documentName || "Project Document");

            return `
                <div class="col-md-6">
                    <div class="understand-doc-card">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <h6 class="mb-0">${escapeHTML(title)}</h6>
                            ${renderStatusBadge(doc.documentStatus)}
                        </div>
                        <p class="mb-2"><strong>What it generally is:</strong> ${escapeHTML(exp.what)}</p>
                        <p><strong>Why buyers check it:</strong> ${escapeHTML(exp.why)}</p>
                    </div>
                </div>
            `;
        }).join("");

        docsExplainHtml = `<div class="row g-3">${docCards}</div>`;
    }

    // Section D: Important Buyer Questions (derived strictly from actual conditions)
    const questions = [];
    const propDate = parseIsoDate(project.proposedCompletion);
    const revDate = parseIsoDate(project.revisedProposedCompletion);

    if (propDate && revDate) {
        if (revDate.getTime() > propDate.getTime()) {
            const days = Math.round((revDate.getTime() - propDate.getTime()) / (1000 * 60 * 60 * 24));
            questions.push(
                "The recorded completion date was revised from " + formatDate(project.proposedCompletion) +
                " to " + formatDate(project.revisedProposedCompletion) + " (" + days + " day(s) later). " +
                "What caused this extension, and which possession date is written in your Agreement for Sale?"
            );
        } else {
            questions.push(
                "Both the proposed and revised completion dates show " + formatDate(project.revisedProposedCompletion) +
                ". Has any newer extension been filed on MahaRERA since this record was captured?"
            );
        }
    } else {
        questions.push(
            "Complete proposed and revised completion dates are not both available here. Can the promoter provide the current registered MahaRERA completion date?"
        );
    }

    if (documents.length === 0) {
        questions.push(
            "No project documents are recorded in this database snapshot. Can the builder share copies or MahaRERA links for the Commencement Certificate, Layout Approval, and Legal Title Report?"
        );
    } else {
        const missingDocs = documents.filter(function (doc) {
            return String(doc.documentStatus || "").toLowerCase() === "not available";
        });
        if (missingDocs.length > 0) {
            const missingNames = missingDocs.slice(0, 3).map(function (d) {
                return d.documentType || d.documentName || "Document";
            }).join(", ");
            questions.push(
                missingDocs.length + " listed document record(s) (" + missingNames +
                ") show 'Not Available' in this record. Have these documents been uploaded on MahaRERA since this filing?"
            );
        } else {
            questions.push(
                documents.length + " document record(s) are listed in this filing. Have you downloaded and verified the actual PDFs (such as Title Report, Layout Approval, and Commencement Certificate) on MahaRERA?"
            );
        }
    }

    if (buildings.length > 0 || apartmentTypes.length > 0) {
        questions.push(
            "This record lists " + buildings.length + " building(s) and " + apartmentTypes.length +
            " apartment configuration(s). Does the quoted flat's wing, floor, and carpet area (in sqm) match the recorded figures?"
        );
    } else {
        questions.push(
            "Building and apartment unit breakdowns are not available here. Can the builder confirm sanctioned wing and carpet-area details from MahaRERA?"
        );
    }

    if (costDetails.length > 0) {
        questions.push(
            costDetails.length + " cost disclosure item(s) are recorded. Do your payment milestones align with verified physical construction progress on site?"
        );
    } else {
        questions.push(
            "Project cost details are not available in this record. Request updated CA and Engineer progress certificates on MahaRERA before making stage-linked payments."
        );
    }

    if (promoter) {
        questions.push(
            "The recorded promoter is " + promoter.promoterName + ". Do your allotment letter, payment receipts, and Agreement for Sale list the exact same promoter entity?"
        );
    } else {
        questions.push(
            "Promoter details are not available in this record. Verify the registered promoter identity on the official MahaRERA portal."
        );
    }

    if (project.landOwnerInvestorFlag === true) {
        questions.push(
            "A landowner or investor involvement flag is recorded. Have you reviewed the development agreement to confirm who has legal authority to sell flats and execute the conveyance?"
        );
    }

    const questionsHtml = `
        <ol class="understand-question-list">
            ${questions.map(function (q) { return `<li>${escapeHTML(q)}</li>`; }).join("")}
        </ol>
    `;

    return `
        <div class="understand-banner">
            <img src="${imgUrl}"
                 alt="Representative residential architecture illustration for ${escapeAttr(project.projectName)}"
                 loading="lazy"
                 onerror="this.remove();">
            <div class="understand-banner-overlay">
                <span class="small text-uppercase fw-bold" style="color: #e6c294; letter-spacing: 1px;">
                    Homebuyer Plain-Language Guide (Representative Imagery)
                </span>
                <h5 class="mb-0 fw-bold">${escapeHTML(project.projectName || "Project Overview")}</h5>
            </div>
        </div>

        <div class="dd-disclaimer">
            <strong>Informational Disclaimer:</strong> Explanations below translate recorded database fields into plain language.
            They do not constitute legal advice or certify that a project is safe, approved, or free of disputes. Always verify
            original documents and latest updates on the official MahaRERA portal.
        </div>

        <div class="details-section-card">
            <div class="details-section-title">A. Project at a Glance</div>
            <p class="small mb-3" style="color: var(--rm-text);">
                <strong>${escapeHTML(project.projectName)}</strong> is recorded as a
                <strong>${escapeHTML(project.projectType)}</strong> project with status
                <strong>${escapeHTML(project.projectStatus)}</strong>, developed by
                <strong>${escapeHTML(promoterText)}</strong>.
            </p>
            <div class="row g-3">
                ${renderField("col-md-6", "Location", locationText)}
                ${renderField("col-sm-6 col-md-3", "Proposed Completion", formatDate(project.proposedCompletion))}
                ${renderField("col-sm-6 col-md-3", "Revised Completion", formatDate(project.revisedProposedCompletion))}
                ${renderField("col-md-4", "Buildings", buildingCountText)}
                ${renderField("col-md-8", "Apartments / Units", apartmentSummaryText)}
            </div>
        </div>

        <div class="details-section-card">
            <div class="details-section-title">B. Important Things to Understand</div>
            ${conceptsHtml}
        </div>

        <div class="details-section-card">
            <div class="details-section-title">C. Understand Project Documents (${documents.length})</div>
            ${docsExplainHtml}
        </div>

        <div class="details-section-card mb-0">
            <div class="details-section-title">D. Important Buyer Questions Based on Recorded Data</div>
            ${questionsHtml}
        </div>
    `;
}


function buildOverviewTab(details) {
    const project = details.project || {};
    const application = details.application;
    const location = details.location;

    const locationSummary = location
        ? formatAddressParts([location.locality, location.taluka, location.district, location.pincode])
        : "Not available";

    const appSection = application ? `
        <div class="details-section-card">
            <div class="details-section-title">MahaRERA Registration &amp; Application</div>
            <div class="row g-3">
                ${renderField("col-sm-6 col-md-3", "Application Number", application.applicationNumber)}
                ${renderField("col-sm-6 col-md-3", "Information Type", application.informationType)}
                ${renderFieldHtml("col-sm-6 col-md-3", "Payment Date", formatDate(application.paymentDate))}
                ${renderFieldHtml("col-sm-6 col-md-3", "Amount Paid", formatCurrency(application.amountPaid))}
            </div>
        </div>
    ` : `
        <div class="details-section-card">
            <div class="details-section-title">MahaRERA Registration &amp; Application</div>
            ${renderEmptyState("Application details are not available for this project.")}
        </div>
    `;

    return `
        ${appSection}
        <div class="details-section-card">
            <div class="details-section-title">Project Summary &amp; Timeline</div>
            <div class="row g-3">
                ${renderField("col-sm-6 col-md-4", "Project ID", project.projectId)}
                ${renderField("col-sm-6 col-md-8", "Project Name", project.projectName)}
                ${renderField("col-sm-6 col-md-4", "Project Type", project.projectType)}
                ${renderFieldHtml("col-sm-6 col-md-4", "Project Status", renderStatusBadge(project.projectStatus))}
                ${renderField("col-md-4", "Location Summary", locationSummary)}
                ${renderFieldHtml("col-sm-6 col-md-3", "Original Proposed", formatDate(project.originalProposedCompletion))}
                ${renderFieldHtml("col-sm-6 col-md-3", "Proposed Completion", formatDate(project.proposedCompletion))}
                ${renderFieldHtml("col-sm-6 col-md-3", "Revised Completion", formatDate(project.revisedProposedCompletion))}
                ${renderFieldHtml("col-sm-6 col-md-3", "Actual Completion", formatDate(project.actualCompletion))}
                ${renderField("col-sm-4", "Litigation Flag", formatBoolean(project.litigationFlag))}
                ${renderField("col-sm-4", "Co-Promoter Flag", formatBoolean(project.coPromoterFlag))}
                ${renderField("col-sm-4", "Land Owner / Investor Flag", formatBoolean(project.landOwnerInvestorFlag))}
            </div>
        </div>

        <div class="details-section-card">
            <div class="details-section-title">Land Area, FSI &amp; Boundaries</div>
            <div class="row g-3">
                ${renderFieldHtml("col-sm-6 col-md-4", "Land Area", formatArea(project.landAreaSqm))}
                ${renderFieldHtml("col-sm-6 col-md-4", "Recreational Open Space", formatArea(project.recreationalOpenSpaceSqm))}
                ${renderField("col-sm-6 col-md-4", "Total Buildings", project.totalBuildingCount)}
                ${renderField("col-sm-6 col-md-4", "Sanctioned Buildings", project.sanctionedBuildingCount)}
                ${renderField("col-sm-6 col-md-4", "Not Sanctioned Buildings", project.proposedNotSanctionedBuildingCount)}
                ${renderFieldHtml("col-sm-6 col-md-4", "Proposed FSI", formatArea(project.proposedFsiBuildupSqm))}
                ${renderFieldHtml("col-sm-6 col-md-4", "Approved FSI", formatArea(project.approvedFsiBuildupSqm))}
                ${renderFieldHtml("col-sm-6 col-md-4", "Total FSI", formatArea(project.totalFsi))}
                ${renderField("col-12", "Plot / Survey / CTS", project.plotSurveyCts)}
                ${renderField("col-sm-6 col-md-3", "Boundary East", project.boundaryEast)}
                ${renderField("col-sm-6 col-md-3", "Boundary West", project.boundaryWest)}
                ${renderField("col-sm-6 col-md-3", "Boundary North", project.boundaryNorth)}
                ${renderField("col-sm-6 col-md-3", "Boundary South", project.boundarySouth)}
            </div>
        </div>

        <div class="details-section-card mb-0">
            <div class="details-section-title">Quick Possession Date Comparison</div>
            <div class="row g-2 align-items-end">
                <div class="col-md-7">
                    <label for="modalBuilderDateInput" class="form-label mb-1 fw-semibold">Builder-Provided Possession Date</label>
                    <input type="date" id="modalBuilderDateInput" class="form-control form-control-sm">
                </div>
                <div class="col-md-5">
                    <button type="button" class="btn primary-btn btn-sm w-100 py-2"
                        onclick="compareModalProjectDate(${Number(project.projectId)})">
                        Compare With RERA Date
                    </button>
                </div>
            </div>
            <div id="modalComparisonResult" class="mt-3"></div>
        </div>
    `;
}


function buildTimelineRiskTab(details) {
    const project = details.project || {};
    const works = details.developmentWorks || [];

    const origDate = parseIsoDate(project.originalProposedCompletion);
    const propDate = parseIsoDate(project.proposedCompletion);
    const revDate = parseIsoDate(project.revisedProposedCompletion);
    const actualDate = parseIsoDate(project.actualCompletion);

    const baselineDate = origDate || propDate;
    const baselineLabel = origDate ? "Original Proposed Completion" : "Proposed Completion";

    let extensionDays = null;
    if (baselineDate && revDate) {
        extensionDays = Math.round((revDate.getTime() - baselineDate.getTime()) / (1000 * 60 * 60 * 24));
    }

    const effectiveCompletionDate = revDate || propDate || origDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Build rule-based observations strictly from recorded fields
    const indicators = [];

    if (baselineDate && revDate) {
        if (extensionDays > 0) {
            indicators.push({
                label: "Date Extended",
                badgeClass: "status-badge-warn",
                detail: "Recorded Fact: Revised proposed completion date (" + formatDate(project.revisedProposedCompletion) +
                    ") is " + extensionDays + " day(s) later than " + baselineLabel +
                    " (" + formatDate(origDate ? project.originalProposedCompletion : project.proposedCompletion) + ")."
            });
        } else if (extensionDays === 0) {
            indicators.push({
                label: "Date Unchanged",
                badgeClass: "",
                detail: "Recorded Fact: " + baselineLabel + " and Revised Proposed Completion match (" +
                    formatDate(project.revisedProposedCompletion) + ")."
            });
        } else {
            indicators.push({
                label: "Date Updated Earlier",
                badgeClass: "status-badge-neutral",
                detail: "Recorded Fact: Revised proposed completion date is " + Math.abs(extensionDays) +
                    " day(s) earlier than " + baselineLabel + "."
            });
        }
    } else {
        indicators.push({
            label: "Insufficient Information",
            badgeClass: "status-badge-neutral",
            detail: "Rule Observation: Both baseline and revised proposed completion dates are required to calculate extension duration."
        });
    }

    if (actualDate) {
        indicators.push({
            label: "Completion Recorded",
            badgeClass: "",
            detail: "Recorded Fact: Actual completion date is recorded as " + formatDate(project.actualCompletion) + "."
        });
    } else if (effectiveCompletionDate) {
        if (effectiveCompletionDate.getTime() < today.getTime()) {
            indicators.push({
                label: "Completion Date Passed",
                badgeClass: "status-badge-alert",
                detail: "Rule Observation: The latest recorded proposed/revised completion date (" +
                    formatDate(project.revisedProposedCompletion || project.proposedCompletion || project.originalProposedCompletion) +
                    ") has passed, and no actual completion date is recorded in the database. Missing actual completion data does not confirm delay or completion on its own—please verify updated MahaRERA filings and Occupancy Certificate records."
            });
        } else {
            indicators.push({
                label: "Within Scheduled Timeline",
                badgeClass: "",
                detail: "Rule Observation: The latest recorded proposed/revised completion date has not yet passed; no actual completion date is recorded."
            });
        }
    } else {
        indicators.push({
            label: "Insufficient Information",
            badgeClass: "status-badge-neutral",
            detail: "Rule Observation: Neither proposed/revised completion dates nor actual completion date are available in the database."
        });
    }

    if (works.length === 0) {
        indicators.push({
            label: "Insufficient Information",
            badgeClass: "status-badge-neutral",
            detail: "Recorded Fact: No development work records are available for this project."
        });
    }

    const indicatorsHtml = indicators.map(function (ind) {
        return `
            <div class="risk-indicator-item">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                    <span class="status-badge ${ind.badgeClass}">${escapeHTML(ind.label)}</span>
                </div>
                <p class="mb-0 small text-secondary">${escapeHTML(ind.detail)}</p>
            </div>
        `;
    }).join("");

    const extensionSummary = (extensionDays === null)
        ? "Not available"
        : (extensionDays > 0
            ? extensionDays + " day(s) extended (from " + baselineLabel + ")"
            : (extensionDays === 0 ? "0 days (No extension)" : Math.abs(extensionDays) + " day(s) earlier"));

    const timelineHtml = `
        <ul class="timeline-list">
            <li class="timeline-item">
                <span class="timeline-marker ${origDate ? "" : "timeline-marker-muted"}"></span>
                <div class="timeline-content">
                    <span class="details-label">Original Proposed Completion Date</span>
                    <span class="details-value">${formatDate(project.originalProposedCompletion)}</span>
                </div>
            </li>
            <li class="timeline-item">
                <span class="timeline-marker ${propDate ? "" : "timeline-marker-muted"}"></span>
                <div class="timeline-content">
                    <span class="details-label">Proposed Completion Date</span>
                    <span class="details-value">${formatDate(project.proposedCompletion)}</span>
                </div>
            </li>
            <li class="timeline-item">
                <span class="timeline-marker ${extensionDays !== null && extensionDays > 0 ? "timeline-marker-warn" : (revDate ? "" : "timeline-marker-muted")}"></span>
                <div class="timeline-content">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                            <span class="details-label">Revised Proposed Completion Date</span>
                            <span class="details-value">${formatDate(project.revisedProposedCompletion)}</span>
                        </div>
                        <span class="status-badge ${extensionDays !== null && extensionDays > 0 ? "status-badge-warn" : "status-badge-neutral"}">
                            Extension: ${escapeHTML(extensionSummary)}
                        </span>
                    </div>
                </div>
            </li>
            <li class="timeline-item">
                <span class="timeline-marker ${actualDate ? "timeline-marker-success" : "timeline-marker-muted"}"></span>
                <div class="timeline-content">
                    <span class="details-label">Actual Completion Date</span>
                    <span class="details-value">${formatDate(project.actualCompletion)}</span>
                </div>
            </li>
            <li class="timeline-item">
                <span class="timeline-marker ${project.lastModifiedDate ? "" : "timeline-marker-muted"}"></span>
                <div class="timeline-content">
                    <span class="details-label">Last Modified Date</span>
                    <span class="details-value">${formatDate(project.lastModifiedDate)}</span>
                </div>
            </li>
        </ul>
    `;

    const devWorksHtml = works.length > 0
        ? `
            <p class="small text-muted mb-2">
                Showing ${works.length} recorded facility/work item(s) directly from the MahaRERA development work table.
                No combined project-wide completion percentage is assumed where individual items differ in applicability.
            </p>
            ${renderDevelopmentWorksTable(works, "No development work records available for this project.")}
        `
        : renderEmptyState("No development work records available for this project.");

    return `
        <div class="details-section-card">
            <div class="details-section-title">Recorded Project Timeline</div>
            ${timelineHtml}
        </div>
        <div class="details-section-card">
            <div class="details-section-title">Rule-Based Timeline &amp; Delay Risk Indicators</div>
            ${indicatorsHtml}
        </div>
        <div class="details-section-card mb-0">
            <div class="details-section-title">Recorded Development Work Details (${works.length})</div>
            ${devWorksHtml}
        </div>
    `;
}


function buildDueDiligenceTab(details) {
    const project = details.project || {};
    const projectId = Number(project.projectId);
    const application = details.application;
    const promoter = details.promoter;
    const members = details.promoterMembers || [];
    const professionals = details.professionals || [];
    const documents = details.documents || [];
    const bankAccounts = details.bankAccounts || [];
    const costDetails = details.costDetails || [];
    const parkingSummaries = details.parkingSummaries || [];
    const buildings = details.buildings || [];
    const developmentWorks = details.developmentWorks || [];

    const regCertDocs = documents.filter(function (doc) {
        const text = ((doc.documentType || "") + " " + (doc.documentName || "")).toLowerCase();
        return text.includes("registration certificate");
    });
    const extensionDocs = documents.filter(function (doc) {
        const text = ((doc.documentType || "") + " " + (doc.documentName || "")).toLowerCase();
        return doc.extensionCertificate === true || text.includes("extension");
    });

    const categories = [
        {
            id: "cat-reg",
            title: "A. Project Registration",
            items: [
                {
                    id: "reg-name-app",
                    title: "Project name and registration application details",
                    status: (project.projectName && application && application.applicationNumber)
                        ? "Available"
                        : "Not Available",
                    detail: (project.projectName && application && application.applicationNumber)
                        ? ("Recorded project name: " + project.projectName + " | Application No: " + application.applicationNumber + ".")
                        : "Project name or MahaRERA application number is missing in the API response."
                },
                {
                    id: "reg-status",
                    title: "Project status recorded",
                    status: project.projectStatus ? "Available" : "Not Available",
                    detail: project.projectStatus
                        ? ("Recorded status: " + project.projectStatus + ".")
                        : "Project status is not recorded."
                },
                {
                    id: "reg-dates",
                    title: "Proposed and revised completion dates",
                    status: (project.proposedCompletion || project.revisedProposedCompletion)
                        ? "Available"
                        : "Not Available",
                    detail: (project.proposedCompletion || project.revisedProposedCompletion)
                        ? ("Proposed: " + formatDate(project.proposedCompletion) + " | Revised: " + formatDate(project.revisedProposedCompletion) +
                           " | Original Proposed: " + formatDate(project.originalProposedCompletion) + ".")
                        : "Proposed and revised completion dates are not recorded."
                },
                {
                    id: "reg-cert",
                    title: "Official registration certificate record",
                    status: regCertDocs.length > 0 ? "Needs Verification" : "Not Available",
                    detail: regCertDocs.length > 0
                        ? (regCertDocs.length + " matching document record(s) found; verify the official certificate directly on the MahaRERA portal.")
                        : "No separate registration certificate document is present in the API response; only the application number is recorded."
                }
            ]
        },
        {
            id: "cat-promoter",
            title: "B. Builder and Promoter",
            items: [
                {
                    id: "prom-info",
                    title: "Promoter information",
                    status: promoter ? "Available" : "Not Available",
                    detail: promoter
                        ? ("Recorded promoter: " + (promoter.promoterName || "Not available") +
                           " (" + (promoter.organizationType || "Organization type not available") + ").")
                        : "Promoter record is not available."
                },
                {
                    id: "prom-members",
                    title: "Promoter members recorded",
                    status: members.length > 0 ? "Available" : "Not Available",
                    detail: members.length > 0
                        ? (members.length + " promoter member(s) recorded in the database.")
                        : "No promoter member records are listed for this promoter."
                },
                {
                    id: "prom-profs",
                    title: "Project professionals recorded",
                    status: professionals.length > 0 ? "Available" : "Not Available",
                    detail: professionals.length > 0
                        ? (professionals.length + " professional(s) recorded (see Documents & Team tab for certificate numbers).")
                        : "No project professional records are listed."
                }
            ]
        },
        {
            id: "cat-docs",
            title: "C. Project Documents",
            items: [
                {
                    id: "docs-list",
                    title: "Project documents recorded",
                    status: documents.length > 0 ? "Needs Verification" : "Not Available",
                    detail: documents.length > 0
                        ? (documents.length + " document record(s) exist in the database. Existence of a record does not confirm legal validity or regulatory approval; inspect the uploaded files on MahaRERA.")
                        : "No project documents are recorded in the current database response.",
                    sublist: documents.slice(0, 6).map(function (doc) {
                        return (doc.documentType || "Document") + ": " + (doc.documentName || "Not available") +
                            " (" + (doc.documentStatus || "Status not available") + ")";
                    }),
                    extraCount: documents.length > 6 ? (documents.length - 6) : 0
                },
                {
                    id: "docs-ext",
                    title: "Extension certificate record",
                    status: extensionDocs.length > 0 ? "Needs Verification" : "Not Available",
                    detail: extensionDocs.length > 0
                        ? (extensionDocs.length + " extension certificate record(s) found; verify validity on MahaRERA.")
                        : "No extension certificate document is recorded in the project documents list."
                }
            ]
        },
        {
            id: "cat-financial",
            title: "D. Financial Information",
            items: [
                {
                    id: "fin-bank",
                    title: "Designated bank account record",
                    status: bankAccounts.length > 0 ? "Needs Verification" : "Not Available",
                    detail: bankAccounts.length > 0
                        ? (bankAccounts.length + " bank account record(s) found (" + (bankAccounts[0].bankName || "Bank name not available") +
                           "). Confirm designated RERA account compliance before payment.")
                        : "No bank account record is present in the API response. Missing bank account data is not proof of financial misconduct."
                },
                {
                    id: "fin-cost",
                    title: "Project cost details",
                    status: costDetails.length > 0 ? "Available" : "Not Available",
                    detail: costDetails.length > 0
                        ? (costDetails.length + " cost breakdown item(s) recorded.")
                        : "No cost detail records are available for this project."
                },
                {
                    id: "fin-parking",
                    title: "Parking information",
                    status: parkingSummaries.length > 0 ? "Available" : "Not Available",
                    detail: parkingSummaries.length > 0
                        ? (parkingSummaries.length + " parking summary record(s) recorded.")
                        : "No parking summary records are available."
                }
            ]
        },
        {
            id: "cat-construction",
            title: "E. Construction and Development",
            items: [
                {
                    id: "con-buildings",
                    title: "Building information",
                    status: buildings.length > 0 ? "Available" : "Not Available",
                    detail: buildings.length > 0
                        ? (buildings.length + " building record(s) found with sanctioned/proposed details.")
                        : "No building records are available."
                },
                {
                    id: "con-dev",
                    title: "Development work information",
                    status: developmentWorks.length > 0 ? "Available" : "Not Available",
                    detail: developmentWorks.length > 0
                        ? (developmentWorks.length + " development work / facility item(s) recorded:")
                        : "No development work records are available.",
                    sublist: developmentWorks.slice(0, 5).map(function (w) {
                        return (w.facilityName || "Facility") + " — Available: " + formatBoolean(w.available) +
                            ", Recorded %: " + formatPercent(w.completionPercent);
                    }),
                    extraCount: developmentWorks.length > 5 ? (developmentWorks.length - 5) : 0
                }
            ]
        },
        {
            id: "cat-legal",
            title: "F. Legal and Additional Verification",
            items: [
                {
                    id: "leg-cases",
                    title: "Litigation case records in API response",
                    status: "Not Available",
                    detail: "Detailed litigation case records are not included in the current project details API response. Absence of litigation rows must not be treated as proof that no disputes exist."
                },
                {
                    id: "leg-flag",
                    title: "Recorded litigation flag",
                    status: (project.litigationFlag !== null && project.litigationFlag !== undefined)
                        ? "Needs Verification"
                        : "Not Available",
                    detail: (project.litigationFlag !== null && project.litigationFlag !== undefined)
                        ? ("Database litigation flag is recorded as: " + formatBoolean(project.litigationFlag) +
                           ". Verify current court and MahaRERA complaint records independently.")
                        : "Litigation flag is not recorded."
                },
                {
                    id: "leg-flags-extra",
                    title: "Co-promoter and landowner / investor disclosures",
                    status: (project.coPromoterFlag === true || project.landOwnerInvestorFlag === true)
                        ? "Needs Verification"
                        : ((project.coPromoterFlag !== null || project.landOwnerInvestorFlag !== null)
                            ? "Available"
                            : "Not Available"),
                    detail: "Co-Promoter Flag: " + formatBoolean(project.coPromoterFlag) +
                        " | Land Owner / Investor Flag: " + formatBoolean(project.landOwnerInvestorFlag) +
                        ((project.coPromoterFlag === true || project.landOwnerInvestorFlag === true)
                            ? ". Verify joint-development and title rights carefully."
                            : ".")
                }
            ]
        }
    ];

    const reviewedMap = dueDiligenceReviewedState[projectId] || {};
    let totalItems = 0;
    let reviewedCount = 0;

    const categoriesHtml = categories.map(function (cat) {
        const collapseId = "dd-" + projectId + "-" + cat.id;

        const itemsHtml = cat.items.map(function (item) {
            totalItems += 1;
            const isChecked = reviewedMap[item.id] === true;
            if (isChecked) {
                reviewedCount += 1;
            }
            const inputId = "dd-check-" + projectId + "-" + item.id;
            const statusClass = getDueDiligenceBadgeClass(item.status);

            let sublistHtml = "";
            if (item.sublist && item.sublist.length > 0) {
                const liHtml = item.sublist.map(function (entry) {
                    return `<li>${escapeHTML(entry)}</li>`;
                }).join("");
                const moreHtml = item.extraCount > 0
                    ? `<li class="text-muted">...and ${item.extraCount} more recorded item(s) shown in the corresponding tab.</li>`
                    : "";
                sublistHtml = `<ul class="dd-sublist">${liHtml}${moreHtml}</ul>`;
            }

            return `
                <div class="dd-item ${isChecked ? "dd-item-reviewed" : ""}">
                    <div class="d-flex align-items-start gap-2">
                        <input type="checkbox"
                               id="${inputId}"
                               class="dd-item-checkbox form-check-input flex-shrink-0"
                               data-project-id="${projectId}"
                               data-item-id="${escapeHTML(item.id)}"
                               ${isChecked ? "checked" : ""}>
                        <div class="flex-grow-1">
                            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                                <label for="${inputId}" class="dd-item-title mb-0">${escapeHTML(item.title)}</label>
                                <span class="status-badge ${statusClass}">${escapeHTML(item.status)}</span>
                            </div>
                            <p class="dd-item-detail mb-0">${escapeHTML(item.detail)}</p>
                            ${sublistHtml}
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        return `
            <div class="dd-category-card">
                <button type="button"
                        class="dd-category-toggle"
                        data-bs-toggle="collapse"
                        data-bs-target="#${collapseId}"
                        aria-expanded="true"
                        aria-controls="${collapseId}">
                    <span>${escapeHTML(cat.title)}</span>
                    <span class="dd-toggle-hint">Collapse</span>
                </button>
                <div id="${collapseId}" class="collapse show dd-category-collapse">
                    <div class="dd-category-body">
                        ${itemsHtml}
                    </div>
                </div>
            </div>
        `;
    }).join("");

    const percent = totalItems > 0 ? Math.round((reviewedCount / totalItems) * 100) : 0;

    return `
        <div class="dd-disclaimer">
            <strong>Important Notice:</strong> Checklist statuses ("Available", "Not Available", "Needs Verification")
            reflect whether corresponding records exist in the database and do not constitute legal approval, regulatory
            authenticity, or title clearance. Reviewed checkboxes are stored only in your current browser session.
        </div>

        <div class="dd-summary-bar">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <div>
                    <span class="details-label mb-0">Review Progress</span>
                    <span id="ddProgressText" class="fw-bold" style="color: var(--rm-primary);">
                        ${reviewedCount} of ${totalItems} items reviewed (${percent}%)
                    </span>
                </div>
                <button type="button"
                        id="resetDueDiligenceBtn"
                        class="btn btn-outline-secondary btn-sm"
                        data-project-id="${projectId}">
                    Reset Checklist
                </button>
            </div>
            <div class="progress dd-progress" role="progressbar" aria-label="Due diligence review progress"
                 aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
                <div id="ddProgressBar" class="progress-bar" style="width: ${percent}%"></div>
            </div>
        </div>

        ${categoriesHtml}
    `;
}


function getDueDiligenceBadgeClass(status) {
    if (status === "Available") {
        return "";
    }
    if (status === "Needs Verification") {
        return "status-badge-warn";
    }
    return "status-badge-neutral";
}


function updateDueDiligenceProgress(projectId) {
    const $checks = $("#tab-due-diligence .dd-item-checkbox[data-project-id='" + Number(projectId) + "']");
    const total = $checks.length;
    const reviewed = $checks.filter(":checked").length;
    const percent = total > 0 ? Math.round((reviewed / total) * 100) : 0;

    $("#ddProgressText").text(reviewed + " of " + total + " items reviewed (" + percent + "%)");
    $("#ddProgressBar").css("width", percent + "%");
    $("#tab-due-diligence .dd-progress").attr("aria-valuenow", percent);
}


function buildBuilderVerificationTab(details) {
    const project = details.project || {};
    const projectId = Number(project.projectId);
    const savedState = builderVerificationState[projectId] || {};
    const inputs = savedState.inputs || {};
    const resultsHtml = savedState.resultsHtml || "";

    return `
        <div class="details-section-card">
            <div class="details-section-title">Enter Builder-Provided Information</div>
            <p class="small text-muted mb-3">
                Enter values quoted in the builder's brochure, allotment letter, or quotation to check consistency
                with recorded MahaRERA data for <strong>${escapeHTML(project.projectName)}</strong>.
                Entered values stay in this browser session only and are never saved to the database.
            </p>

            <form id="bvVerificationForm" onsubmit="return false;">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label for="bvProjectName" class="form-label fw-semibold">Project Name</label>
                        <input type="text" id="bvProjectName" class="form-control form-control-sm"
                               placeholder="e.g. NANDHA RESIDENCY"
                               value="${escapeAttr(inputs.projectName)}">
                    </div>
                    <div class="col-md-6">
                        <label for="bvPromoterName" class="form-label fw-semibold">Promoter / Builder Name</label>
                        <input type="text" id="bvPromoterName" class="form-control form-control-sm"
                               placeholder="e.g. AMIT C THAKUR"
                               value="${escapeAttr(inputs.promoterName)}">
                    </div>
                    <div class="col-md-6">
                        <label for="bvApplicationNo" class="form-label fw-semibold">MahaRERA Application Number</label>
                        <input type="text" id="bvApplicationNo" class="form-control form-control-sm"
                               placeholder="e.g. REA52100009862"
                               value="${escapeAttr(inputs.applicationNo)}">
                    </div>
                    <div class="col-md-6">
                        <label for="bvPossessionDate" class="form-label fw-semibold">Proposed Possession / Completion Date</label>
                        <input type="date" id="bvPossessionDate" class="form-control form-control-sm"
                               value="${escapeAttr(inputs.possessionDate)}">
                    </div>
                    <div class="col-sm-6 col-md-3">
                        <label for="bvDistrict" class="form-label fw-semibold">District</label>
                        <input type="text" id="bvDistrict" class="form-control form-control-sm"
                               placeholder="e.g. Pune"
                               value="${escapeAttr(inputs.district)}">
                    </div>
                    <div class="col-sm-6 col-md-3">
                        <label for="bvPincode" class="form-label fw-semibold">Pincode</label>
                        <input type="text" id="bvPincode" class="form-control form-control-sm"
                               placeholder="e.g. 412202"
                               value="${escapeAttr(inputs.pincode)}">
                    </div>
                    <div class="col-sm-6 col-md-3">
                        <label for="bvLandAreaSqm" class="form-label fw-semibold">Land Area (sqm)</label>
                        <input type="number" step="0.01" min="0" id="bvLandAreaSqm" class="form-control form-control-sm"
                               placeholder="e.g. 1571.31"
                               value="${escapeAttr(inputs.landAreaSqm)}">
                    </div>
                    <div class="col-sm-6 col-md-3">
                        <label for="bvTotalBuildings" class="form-label fw-semibold">Total Buildings</label>
                        <input type="number" step="1" min="0" id="bvTotalBuildings" class="form-control form-control-sm"
                               placeholder="e.g. 1"
                               value="${escapeAttr(inputs.totalBuildings)}">
                    </div>
                </div>

                <div class="d-flex flex-wrap gap-2 mt-3">
                    <button type="button" id="bvCompareBtn" class="btn primary-btn btn-sm px-3"
                            data-project-id="${projectId}">
                        Compare Information
                    </button>
                    <button type="button" id="bvClearBtn" class="btn btn-outline-secondary btn-sm px-3"
                            data-project-id="${projectId}">
                        Clear Form
                    </button>
                </div>
            </form>

            <div id="bvStatusMessage" class="mt-3"></div>
        </div>

        <div id="bvResultsContainer">${resultsHtml}</div>
    `;
}

function escapeAttr(value) {
    if (value === null || value === undefined || value === "") {
        return "";
    }
    return $("<div>").text(String(value)).html().replace(/"/g, "&quot;");
}

function normalizeCompareText(value) {
    if (value === null || value === undefined) {
        return "";
    }
    return String(value).trim().replace(/\s+/g, " ").toLowerCase();
}

function compareTextValues(builderVal, reraVal) {
    const bNorm = normalizeCompareText(builderVal);
    if (bNorm === "") {
        return "Not Provided";
    }
    const rNorm = normalizeCompareText(reraVal);
    if (rNorm === "") {
        return "Not Available in RERA Record";
    }
    return bNorm === rNorm ? "Match" : "Mismatch";
}

function compareNumericValues(builderVal, reraVal) {
    const bTrim = (builderVal === null || builderVal === undefined) ? "" : String(builderVal).trim();
    if (bTrim === "") {
        return "Not Provided";
    }
    if (reraVal === null || reraVal === undefined || String(reraVal).trim() === "") {
        return "Not Available in RERA Record";
    }
    const bNum = Number(bTrim);
    const rNum = Number(reraVal);
    if (Number.isNaN(bNum) || Number.isNaN(rNum)) {
        return "Mismatch";
    }
    return Math.abs(bNum - rNum) < 0.005 ? "Match" : "Mismatch";
}

function getBvBadgeClass(resultLabel) {
    if (resultLabel === "Match") {
        return "bv-badge-match";
    }
    if (resultLabel === "Mismatch") {
        return "bv-badge-mismatch";
    }
    if (resultLabel === "Not Available in RERA Record") {
        return "bv-badge-na";
    }
    return "bv-badge-missing";
}

function runBuilderVsReraVerification(projectId) {
    const id = Number(projectId);
    const details = projectDetailsCache[id];
    if (!details) {
        $("#bvStatusMessage").html(
            '<div class="alert alert-danger py-2 mb-0">Project details are not loaded yet. Please reopen the modal.</div>'
        );
        return;
    }

    const inputs = {
        projectName: ($("#bvProjectName").val() || "").trim(),
        promoterName: ($("#bvPromoterName").val() || "").trim(),
        applicationNo: ($("#bvApplicationNo").val() || "").trim(),
        possessionDate: ($("#bvPossessionDate").val() || "").trim(),
        district: ($("#bvDistrict").val() || "").trim(),
        pincode: ($("#bvPincode").val() || "").trim(),
        landAreaSqm: ($("#bvLandAreaSqm").val() || "").trim(),
        totalBuildings: ($("#bvTotalBuildings").val() || "").trim()
    };

    const hasAnyInput = Object.keys(inputs).some(function (key) {
        return inputs[key] !== "";
    });
    if (!hasAnyInput) {
        $("#bvStatusMessage").html(
            '<div class="alert alert-warning py-2 mb-0">Please enter at least one builder-provided field to compare.</div>'
        );
        return;
    }

    if (inputs.possessionDate !== "" && !parseIsoDate(inputs.possessionDate)) {
        $("#bvStatusMessage").html(
            '<div class="alert alert-warning py-2 mb-0">Please enter a valid possession date in YYYY-MM-DD format.</div>'
        );
        return;
    }

    if (inputs.landAreaSqm !== "" && (Number.isNaN(Number(inputs.landAreaSqm)) || Number(inputs.landAreaSqm) < 0)) {
        $("#bvStatusMessage").html(
            '<div class="alert alert-warning py-2 mb-0">Please enter a valid non-negative number for Land Area.</div>'
        );
        return;
    }

    if (inputs.totalBuildings !== "") {
        const bldgNum = Number(inputs.totalBuildings);
        if (!Number.isInteger(bldgNum) || bldgNum < 0) {
            $("#bvStatusMessage").html(
                '<div class="alert alert-warning py-2 mb-0">Please enter a valid whole number for Total Buildings.</div>'
            );
            return;
        }
    }

    $("#bvStatusMessage").empty();

    if (inputs.possessionDate !== "") {
        $("#bvStatusMessage").html(
            '<div class="text-muted small">Comparing possession date with official MahaRERA API...</div>'
        );
        $("#bvCompareBtn").prop("disabled", true);

        $.ajax({
            url: API_URL + "/" + id + "/compare-dates",
            method: "GET",
            data: { builderDate: inputs.possessionDate },
            dataType: "json",

            success: function (dateResult) {
                $("#bvStatusMessage").empty();
                $("#bvCompareBtn").prop("disabled", false);
                const html = buildBuilderVerificationResultsHtml(details, inputs, dateResult);
                builderVerificationState[id] = { inputs: inputs, resultsHtml: html };
                $("#bvResultsContainer").html(html);
            },

            error: function (xhr) {
                $("#bvCompareBtn").prop("disabled", false);
                $("#bvStatusMessage").html(
                    '<div class="alert alert-danger py-2 mb-0">' +
                    'Unable to verify possession date against the backend API. Please ensure the backend is running.' +
                    '</div>'
                );
                console.error("Builder Verification Date API Error:", xhr);
            }
        });
    } else {
        const html = buildBuilderVerificationResultsHtml(details, inputs, null);
        builderVerificationState[id] = { inputs: inputs, resultsHtml: html };
        $("#bvResultsContainer").html(html);
    }
}

function buildBuilderVerificationResultsHtml(details, inputs, dateResult) {
    const project = details.project || {};
    const promoter = details.promoter || {};
    const application = details.application || {};
    const location = details.location || {};

    let dateReraDisplay = formatDate(project.revisedProposedCompletion || project.proposedCompletion);
    let dateResultLabel = "Not Provided";
    let dateNoteHtml = "";

    if (inputs.possessionDate !== "") {
        if (dateResult) {
            dateReraDisplay = formatDate(dateResult.officialReraDate);
            if (dateResult.comparisonStatus === "MATCH") {
                dateResultLabel = "Match";
            } else if (dateResult.comparisonStatus === "NO_RERA_DATE") {
                dateResultLabel = "Not Available in RERA Record";
            } else {
                dateResultLabel = "Mismatch";
            }

            if (dateResult.comparisonMessage) {
                const extText = dateResult.reraDateExtended
                    ? (" (Note: RERA completion date was extended by " + escapeHTML(dateResult.reraExtensionDays) + " day(s).)")
                    : "";
                dateNoteHtml = `
                    <div class="alert alert-info py-2 mt-3 mb-0 small">
                        <strong>Possession Date Check:</strong> ${escapeHTML(dateResult.comparisonMessage)}${extText}
                    </div>
                `;
            }
        }
    }

    const rows = [
        {
            label: "Project Name",
            builder: inputs.projectName || null,
            rera: project.projectName,
            result: compareTextValues(inputs.projectName, project.projectName)
        },
        {
            label: "Promoter / Builder Name",
            builder: inputs.promoterName || null,
            rera: promoter.promoterName,
            result: compareTextValues(inputs.promoterName, promoter.promoterName)
        },
        {
            label: "MahaRERA Application No.",
            builder: inputs.applicationNo || null,
            rera: application.applicationNumber,
            result: compareTextValues(inputs.applicationNo, application.applicationNumber)
        },
        {
            label: "Possession / Completion Date",
            builder: inputs.possessionDate ? formatDate(inputs.possessionDate) : null,
            rera: dateReraDisplay,
            result: dateResultLabel,
            isFormatted: true
        },
        {
            label: "District",
            builder: inputs.district || null,
            rera: location.district,
            result: compareTextValues(inputs.district, location.district)
        },
        {
            label: "Pincode",
            builder: inputs.pincode || null,
            rera: location.pincode,
            result: compareTextValues(inputs.pincode, location.pincode)
        },
        {
            label: "Land Area (sqm)",
            builder: inputs.landAreaSqm ? formatArea(inputs.landAreaSqm) : null,
            rera: formatArea(project.landAreaSqm),
            result: compareNumericValues(inputs.landAreaSqm, project.landAreaSqm),
            isFormatted: true
        },
        {
            label: "Total Buildings",
            builder: inputs.totalBuildings || null,
            rera: project.totalBuildingCount,
            result: compareNumericValues(inputs.totalBuildings, project.totalBuildingCount)
        }
    ];

    const tableRowsHtml = rows.map(function (row) {
        const builderHtml = row.builder === null || row.builder === undefined || row.builder === ""
            ? '<span class="text-muted">Not Provided</span>'
            : (row.isFormatted ? row.builder : escapeHTML(row.builder));
        const reraHtml = row.isFormatted ? row.rera : escapeHTML(row.rera);
        const badgeClass = getBvBadgeClass(row.result);

        return `
            <tr>
                <td class="fw-semibold">${escapeHTML(row.label)}</td>
                <td>${builderHtml}</td>
                <td>${reraHtml}</td>
                <td><span class="status-badge ${badgeClass}">${escapeHTML(row.result)}</span></td>
            </tr>
        `;
    }).join("");

    return `
        <div class="details-section-card">
            <div class="details-section-title">Verification Comparison Results</div>
            <div class="table-responsive">
                <table class="table table-sm table-bordered details-table mb-0">
                    <thead>
                        <tr>
                            <th>Information</th>
                            <th>Builder Provided</th>
                            <th>RERA Record</th>
                            <th>Result</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRowsHtml}
                    </tbody>
                </table>
            </div>
            ${dateNoteHtml}
        </div>

        <div class="bv-explanation-box">
            <strong>How to Interpret These Results</strong>
            <ul>
                <li><strong>Match:</strong> Indicates consistency between the value you entered and the recorded RERA database value.</li>
                <li><strong>Mismatch:</strong> Requires further checking against official MahaRERA filings and your written agreement.</li>
                <li><strong>Not Available in RERA Record / Not Provided:</strong> Missing records require independent verification directly with the promoter or MahaRERA portal.</li>
                <li>This automated comparison is informational only and does not establish document authenticity or legal compliance.</li>
            </ul>
        </div>
    `;
}

function clearBuilderVsReraForm(projectId) {
    const id = Number(projectId);
    delete builderVerificationState[id];
    $("#bvVerificationForm input").val("");
    $("#bvStatusMessage").empty();
    $("#bvResultsContainer").empty();
}


function buildPromoterLocationTab(details) {
    const location = details.location;
    const promoter = details.promoter;
    const members = details.promoterMembers || [];

    const locationHtml = location ? `
        <div class="row g-3">
            ${renderField("col-sm-6 col-md-4", "State", location.state)}
            ${renderField("col-sm-6 col-md-4", "Division", location.division)}
            ${renderField("col-sm-6 col-md-4", "District", location.district)}
            ${renderField("col-sm-6 col-md-4", "Taluka", location.taluka)}
            ${renderField("col-sm-6 col-md-4", "Village", location.village)}
            ${renderField("col-sm-6 col-md-4", "Pincode", location.pincode)}
            ${renderField("col-md-6", "Street", location.street)}
            ${renderField("col-md-6", "Locality", location.locality)}
            ${renderField("col-12", "Full Address", location.fullAddress)}
        </div>
    ` : renderEmptyState("Location details are not available for this project.");

    const promoterHtml = promoter ? `
        <div class="row g-3">
            ${renderField("col-md-6", "Promoter Name", promoter.promoterName)}
            ${renderField("col-md-6", "Organization Type", promoter.organizationType)}
            ${renderField("col-md-6", "Past Experience", formatBoolean(promoter.pastExperience))}
            ${renderField("col-md-6", "Website", promoter.website)}
            ${renderField("col-md-6", "District / Taluka", formatPair(promoter.district, promoter.taluka))}
            ${renderField("col-md-6", "Village / Pincode", formatPair(promoter.village, promoter.pincode))}
            ${renderField("col-12", "Promoter Address", formatAddressParts([
                promoter.addressBlock,
                promoter.addressBuilding,
                promoter.addressStreet,
                promoter.addressLocality,
                promoter.addressLandmark,
                promoter.state
            ]))}
        </div>
    ` : renderEmptyState("Promoter details are not available for this project.");

    let membersHtml = renderEmptyState("No promoter members recorded for this promoter.");
    if (members.length > 0) {
        const rows = members.map(function (m) {
            return `<tr><td>${escapeHTML(m.memberName)}</td><td>${escapeHTML(m.designation)}</td></tr>`;
        }).join("");
        membersHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead><tr><th>Member Name</th><th>Designation</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    return `
        <div class="details-section-card">
            <div class="details-section-title">Project Location</div>
            ${locationHtml}
        </div>
        <div class="details-section-card">
            <div class="details-section-title">Promoter Details</div>
            ${promoterHtml}
        </div>
        <div class="details-section-card mb-0">
            <div class="details-section-title">Promoter Members (${members.length})</div>
            ${membersHtml}
        </div>
    `;
}


function buildBuildingsUnitsTab(details) {
    const buildings = details.buildings || [];
    const apartmentTypes = details.apartmentTypes || [];

    const buildingNameMap = {};
    buildings.forEach(function (b) {
        buildingNameMap[b.buildingId] = b.buildingName || ("Building #" + b.buildingId);
    });

    let buildingsHtml = renderEmptyState("No building records available for this project.");
    if (buildings.length > 0) {
        const rows = buildings.map(function (b) {
            return `
                <tr>
                    <td>${escapeHTML(b.buildingName)}</td>
                    <td>${formatDate(b.proposedCompletion)}</td>
                    <td>${escapeHTML(b.basementCount)}</td>
                    <td>${escapeHTML(b.plinthCount)}</td>
                    <td>${escapeHTML(b.podiumCount)}</td>
                    <td>${escapeHTML(b.superStructureSlabCount)}</td>
                    <td>${escapeHTML(b.stiltCount)}</td>
                    <td>${escapeHTML(b.openParkingCount)} / ${escapeHTML(b.closedParkingCount)}</td>
                </tr>
            `;
        }).join("");

        buildingsHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead>
                        <tr>
                            <th>Building Name</th>
                            <th>Proposed Completion</th>
                            <th>Basements</th>
                            <th>Plinth</th>
                            <th>Podiums</th>
                            <th>Slabs</th>
                            <th>Stilt</th>
                            <th>Parking (Open/Closed)</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    let unitsHtml = renderEmptyState("No apartment unit configurations available for this project.");
    if (apartmentTypes.length > 0) {
        const rows = apartmentTypes.map(function (u) {
            const total = u.apartmentCount;
            const booked = u.bookedApartmentCount;
            const available = (typeof total === "number" && typeof booked === "number")
                ? (total - booked)
                : "Not available";
            const buildingLabel = u.buildingId ? (buildingNameMap[u.buildingId] || ("#" + u.buildingId)) : "Not available";

            return `
                <tr>
                    <td>${escapeHTML(buildingLabel)}</td>
                    <td>${escapeHTML(u.unitType)}</td>
                    <td>${formatArea(u.carpetAreaSqm)}</td>
                    <td>${escapeHTML(total)}</td>
                    <td>${escapeHTML(booked)}</td>
                    <td>${escapeHTML(available)}</td>
                </tr>
            `;
        }).join("");

        unitsHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead>
                        <tr>
                            <th>Building</th>
                            <th>Unit Type</th>
                            <th>Carpet Area</th>
                            <th>Total Units</th>
                            <th>Booked</th>
                            <th>Available</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    return `
        <div class="details-section-card">
            <div class="details-section-title">Buildings (${buildings.length})</div>
            ${buildingsHtml}
        </div>
        <div class="details-section-card mb-0">
            <div class="details-section-title">Apartment Types &amp; Availability (${apartmentTypes.length})</div>
            ${unitsHtml}
        </div>
    `;
}


function buildProgressCostsTab(details) {
    const works = details.developmentWorks || [];
    const parking = details.parkingSummaries || [];
    const costs = details.costDetails || [];

    const worksHtml = renderDevelopmentWorksTable(works, "No development work records available for this project.");

    let parkingHtml = renderEmptyState("No parking summary available for this project.");
    if (parking.length > 0) {
        const rows = parking.map(function (p) {
            return `
                <tr>
                    <td>${escapeHTML(p.parkingType)}</td>
                    <td>${escapeHTML(p.proposedCount)}</td>
                    <td>${escapeHTML(p.bookedCount)}</td>
                    <td>${formatPercent(p.workDonePercent)}</td>
                </tr>
            `;
        }).join("");

        parkingHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead><tr><th>Parking Type</th><th>Proposed</th><th>Booked</th><th>Work Done</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    let costsHtml = renderEmptyState("No cost details recorded for this project.");
    if (costs.length > 0) {
        const rows = costs.map(function (c) {
            return `
                <tr>
                    <td>${escapeHTML(c.costCategory)}</td>
                    <td>${escapeHTML(c.costParticular)}</td>
                    <td>${formatCurrency(c.estimatedAmount)}</td>
                    <td>${formatCurrency(c.actualAmount)}</td>
                </tr>
            `;
        }).join("");

        costsHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead><tr><th>Category</th><th>Particular</th><th>Estimated</th><th>Actual</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    return `
        <div class="details-section-card">
            <div class="details-section-title">Development Works &amp; Amenities (${works.length})</div>
            ${worksHtml}
        </div>
        <div class="details-section-card">
            <div class="details-section-title">Parking Summary (${parking.length})</div>
            ${parkingHtml}
        </div>
        <div class="details-section-card mb-0">
            <div class="details-section-title">Cost Details (${costs.length})</div>
            ${costsHtml}
        </div>
    `;
}


function buildDocumentsTeamTab(details) {
    const documents = details.documents || [];
    const professionals = details.professionals || [];
    const bankAccounts = details.bankAccounts || [];

    let docsHtml = renderEmptyState("No project documents recorded for this project.");
    if (documents.length > 0) {
        const rows = documents.map(function (doc) {
            return `
                <tr>
                    <td>${escapeHTML(doc.documentType)}</td>
                    <td>${escapeHTML(doc.documentName)}</td>
                    <td>${renderStatusBadge(doc.documentStatus)}</td>
                    <td>${formatDate(doc.issueDate)}</td>
                    <td>${formatDate(doc.expiryDate)}</td>
                    <td>${formatBoolean(doc.extensionCertificate)}</td>
                    <td>${escapeHTML(doc.notes)}</td>
                </tr>
            `;
        }).join("");

        docsHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead>
                        <tr>
                            <th>Document Type</th>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Issue Date</th>
                            <th>Expiry Date</th>
                            <th>Extension Cert.</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    let profsHtml = renderEmptyState("No professionals recorded for this project.");
    if (professionals.length > 0) {
        const rows = professionals.map(function (p) {
            return `
                <tr>
                    <td>${escapeHTML(p.professionalType)}</td>
                    <td>${escapeHTML(p.professionalName)}</td>
                    <td>${escapeHTML(p.mahaReraCertificateNo)}</td>
                </tr>
            `;
        }).join("");

        profsHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead><tr><th>Role</th><th>Name</th><th>MahaRERA Certificate No.</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    let banksHtml = renderEmptyState("No designated bank account recorded for this project.");
    if (bankAccounts.length > 0) {
        const rows = bankAccounts.map(function (b) {
            return `
                <tr>
                    <td>${escapeHTML(b.bankName)}</td>
                    <td>${escapeHTML(b.ifscCode)}</td>
                    <td>${escapeHTML(b.branchName)}</td>
                    <td>${escapeHTML(b.bankAddress)}</td>
                </tr>
            `;
        }).join("");

        banksHtml = `
            <div class="table-responsive">
                <table class="table table-sm table-striped table-bordered details-table mb-0">
                    <thead><tr><th>Bank Name</th><th>IFSC Code</th><th>Branch</th><th>Address</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    return `
        <div class="details-section-card">
            <div class="details-section-title">Project Documents (${documents.length})</div>
            ${docsHtml}
        </div>
        <div class="details-section-card">
            <div class="details-section-title">Project Professionals (${professionals.length})</div>
            ${profsHtml}
        </div>
        <div class="details-section-card mb-0">
            <div class="details-section-title">Designated Bank Account (${bankAccounts.length})</div>
            ${banksHtml}
        </div>
    `;
}


// Populate project dropdown in the Date Comparison panel
function populateCompareSelect(projects) {
    const $select = $("#compareProjectSelect");
    if ($select.length === 0) {
        return;
    }

    if (!projects || projects.length === 0) {
        $select.html('<option value="">No projects available</option>');
        return;
    }

    let options = '<option value="">-- Select a Project --</option>';
    projects.forEach(function (project) {
        options += `<option value="${Number(project.projectId)}">${escapeHTML(project.projectName)}</option>`;
    });
    $select.html(options);
}


// Compare date from the modal's Overview tab
function compareModalProjectDate(projectId) {
    const builderDate = $("#modalBuilderDateInput").val();
    fetchDateComparison(projectId, builderDate, $("#modalComparisonResult"));
}


// Call GET /api/projects/{id}/compare-dates?builderDate=YYYY-MM-DD and render result
function fetchDateComparison(projectId, builderDate, $targetContainer) {
    if (!projectId) {
        $targetContainer.html('<div class="alert alert-warning mb-0">Please select a project first.</div>');
        return;
    }
    if (!builderDate) {
        $targetContainer.html('<div class="alert alert-warning mb-0">Please select a builder-provided possession date.</div>');
        return;
    }

    $targetContainer.html('<div class="text-muted">Comparing possession dates...</div>');

    $.ajax({
        url: API_URL + "/" + Number(projectId) + "/compare-dates",
        method: "GET",
        data: { builderDate: builderDate },
        dataType: "json",

        success: function (result) {
            $targetContainer.html(renderDateComparisonResult(result));
        },

        error: function (xhr) {
            $targetContainer.html(
                '<div class="alert alert-danger mb-0">' +
                'Unable to compare dates. Please ensure the backend is running on port 8082.' +
                '</div>'
            );
            console.error("Date Comparison API Error:", xhr);
        }
    });
}


// Render DateComparisonDTO card
function renderDateComparisonResult(data) {
    let badgeClass = "comparison-badge-neutral";
    let statusLabel = "Comparison Result";

    if (data.comparisonStatus === "MATCH") {
        badgeClass = "comparison-badge-match";
        statusLabel = "Dates Match";
    } else if (data.comparisonStatus === "EARLIER_THAN_RERA") {
        badgeClass = "comparison-badge-earlier";
        statusLabel = "Caution: Builder Date Earlier Than RERA";
    } else if (data.comparisonStatus === "LATER_THAN_RERA") {
        badgeClass = "comparison-badge-later";
        statusLabel = "Builder Date Later Than RERA";
    }

    const extensionAlert = data.reraDateExtended
        ? `<div class="alert alert-info mt-3 mb-0 py-2">
                <strong>RERA Extension Notice:</strong> This project's official completion date was extended from
                <strong>${formatDate(data.proposedCompletion)}</strong> to
                <strong>${formatDate(data.revisedProposedCompletion)}</strong>
                (${escapeHTML(data.reraExtensionDays)} day(s) extension).
           </div>`
        : "";

    const diffDisplay = (data.differenceDays === null || data.differenceDays === undefined)
        ? "Not available"
        : (data.differenceDays === 0
            ? "0 days (Exact Match)"
            : (data.differenceDays < 0
                ? Math.abs(data.differenceDays) + " day(s) earlier than RERA"
                : data.differenceDays + " day(s) later than RERA"));

    return `
        <div class="comparison-result-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h6 class="mb-0 fw-bold">${escapeHTML(data.projectName)}</h6>
                <span class="status-badge ${badgeClass}">${escapeHTML(statusLabel)}</span>
            </div>

            <p class="mb-3">${escapeHTML(data.comparisonMessage)}</p>

            <div class="row g-3">
                ${renderFieldHtml("col-sm-6 col-md-3", "Builder Date", formatDate(data.builderPossessionDate))}
                ${renderFieldHtml("col-sm-6 col-md-3", "Official RERA Date", formatDate(data.officialReraDate))}
                ${renderFieldHtml("col-sm-6 col-md-3", "RERA Proposed Date", formatDate(data.proposedCompletion))}
                ${renderFieldHtml("col-sm-6 col-md-3", "RERA Revised Date", formatDate(data.revisedProposedCompletion))}
                ${renderField("col-md-6", "Difference", diffDisplay)}
                ${renderFieldHtml("col-md-6", "Project Status", renderStatusBadge(data.projectStatus))}
            </div>

            ${extensionAlert}
        </div>
    `;
}


// Reusable field & state helpers
function renderField(colClass, label, value) {
    return renderFieldHtml(colClass, label, escapeHTML(value));
}

function renderFieldHtml(colClass, label, safeHtml) {
    return `
        <div class="${colClass}">
            <div class="details-field">
                <span class="details-label">${escapeHTML(label)}</span>
                <span class="details-value">${safeHtml}</span>
            </div>
        </div>
    `;
}

function renderEmptyState(message) {
    return `<div class="details-empty-state">${escapeHTML(message)}</div>`;
}

function renderDevelopmentWorksTable(works, emptyMessage) {
    if (!works || works.length === 0) {
        return renderEmptyState(emptyMessage);
    }
    const rows = works.map(function (w) {
        return `
            <tr>
                <td>${escapeHTML(w.facilityName)}</td>
                <td>${formatBoolean(w.available)}</td>
                <td>${formatPercent(w.completionPercent)}</td>
                <td>${escapeHTML(w.details)}</td>
            </tr>
        `;
    }).join("");

    return `
        <div class="table-responsive">
            <table class="table table-sm table-striped table-bordered details-table mb-0">
                <thead>
                    <tr>
                        <th>Facility Name</th>
                        <th>Available</th>
                        <th>Recorded %</th>
                        <th>Details</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderStatusBadge(status) {
    if (status === null || status === undefined || String(status).trim() === "") {
        return "Not available";
    }
    const normalized = String(status).trim().toLowerCase();
    let variantClass = "status-badge-neutral";
    if (normalized.includes("on-going") || normalized.includes("ongoing") ||
        normalized.includes("completed") || normalized.includes("uploaded") ||
        normalized.includes("approved") || normalized.includes("available")) {
        variantClass = "";
    } else if (normalized.includes("pending") || normalized.includes("extended")) {
        variantClass = "status-badge-warn";
    }
    return `<span class="status-badge ${variantClass}">${escapeHTML(status)}</span>`;
}


// Deterministic representative thumbnail by projectId
function getProjectRepresentativeImage(projectId) {
    const idNum = Number(projectId);
    const index = Number.isInteger(idNum) && idNum > 0
        ? (idNum - 1) % REPRESENTATIVE_PROJECT_IMAGES.length
        : 0;
    return REPRESENTATIVE_PROJECT_IMAGES[index];
}


// Save Projects helpers (store ONLY integer project IDs in localStorage)
function loadSavedProjectIds() {
    try {
        const raw = localStorage.getItem(SAVED_PROJECTS_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }
        const uniqueValidIds = [];
        parsed.forEach(function (val) {
            const num = Number(val);
            if (Number.isInteger(num) && num > 0) {
                if (uniqueValidIds.indexOf(num) === -1) {
                    uniqueValidIds.push(num);
                }
            } else {
                invalidSavedIdsCount += 1;
            }
        });
        return uniqueValidIds;
    } catch (e) {
        return [];
    }
}

function persistSavedProjectIds(ids) {
    try {
        if (!Array.isArray(ids) || ids.length === 0) {
            localStorage.removeItem(SAVED_PROJECTS_STORAGE_KEY);
        } else {
            localStorage.setItem(SAVED_PROJECTS_STORAGE_KEY, JSON.stringify(ids));
        }
    } catch (e) {
        console.warn("Unable to persist saved project IDs to localStorage:", e);
    }
}

function reconcileSavedProjects(projects) {
    const validIdSet = {};
    (projects || []).forEach(function (p) {
        validIdSet[Number(p.projectId)] = true;
    });

    const validSaved = [];
    savedProjectIds.forEach(function (id) {
        if (validIdSet[id]) {
            if (validSaved.indexOf(id) === -1) {
                validSaved.push(id);
            }
        } else {
            invalidSavedIdsCount += 1;
        }
    });

    savedProjectIds = validSaved;
    persistSavedProjectIds(savedProjectIds);
}

function toggleSavedProject(projectId) {
    const id = Number(projectId);
    if (!Number.isInteger(id) || id <= 0) {
        return;
    }

    const existsInProjects = allProjects.some(function (p) {
        return Number(p.projectId) === id;
    });
    if (!existsInProjects) {
        return;
    }

    const idx = savedProjectIds.indexOf(id);
    if (idx === -1) {
        savedProjectIds.push(id);
    } else {
        savedProjectIds.splice(idx, 1);
    }

    persistSavedProjectIds(savedProjectIds);
    syncCardControlsState();
    renderSavedProjects();
}

function renderSavedProjects() {
    const count = savedProjectIds.length;
    $("#savedCountBadge").text(count);
    $("#savedSectionCount").text(count + " Saved");
    $("#clearSavedBtn").toggleClass("d-none", count === 0);

    const noticeHtml = invalidSavedIdsCount > 0
        ? `<div class="col-12">
               <div class="alert alert-warning py-2 mb-1 small">
                   ${invalidSavedIdsCount} unavailable or invalid saved project ID(s) were ignored safely.
               </div>
           </div>`
        : "";

    if (count === 0) {
        $("#savedProjectsContainer").html(
            noticeHtml +
            '<div class="col-12">' +
            renderEmptyState("No projects saved yet. Click Save Project on any project card above to bookmark it here.") +
            '</div>'
        );
        return;
    }

    let html = noticeHtml;
    savedProjectIds.forEach(function (id) {
        const project = allProjects.find(function (p) {
            return Number(p.projectId) === id;
        });
        if (!project) {
            return;
        }

        const name = escapeHTML(project.projectName || "Unnamed Project");
        const status = escapeHTML(project.projectStatus || "Not available");
        const area = project.landAreaSqm ?? "Not available";
        const date = formatDate(project.revisedProposedCompletion || project.proposedCompletion);
        const imgUrl = getProjectRepresentativeImage(id);

        html += `
            <div class="col-md-6 col-lg-4">
                <div class="saved-project-card">
                    <div class="d-flex gap-3 align-items-start">
                        <div class="saved-project-thumb">
                            <img src="${imgUrl}"
                                 alt="Representative residential architecture illustration for ${name}"
                                 loading="lazy"
                                 onerror="this.remove();">
                        </div>
                        <div class="flex-grow-1 min-w-0">
                            <span class="status-badge mb-1">${status}</span>
                            <h6 class="fw-bold mb-1 text-truncate" style="color: var(--rm-primary);">${name}</h6>
                            <div class="small text-muted">Area: ${area} sqm | Completion: ${date}</div>
                        </div>
                    </div>
                    <div class="d-flex flex-wrap gap-2 mt-auto">
                        <button type="button" class="btn primary-btn btn-sm flex-grow-1"
                                onclick="showProjectDetails(${id})">
                            View Details
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm remove-saved-btn"
                                data-project-id="${id}">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    $("#savedProjectsContainer").html(html);
}


// Side-by-Side Comparison selection helpers (min 2, max 4)
function toggleCompareSelection(projectId, wantsSelected) {
    const id = Number(projectId);
    if (!Number.isInteger(id) || id <= 0) {
        return false;
    }

    const existsInProjects = allProjects.some(function (p) {
        return Number(p.projectId) === id;
    });
    if (!existsInProjects) {
        return false;
    }

    const existingIndex = selectedCompareIds.indexOf(id);

    if (wantsSelected) {
        if (existingIndex !== -1) {
            updateCompareToolbar();
            return true;
        }
        if (selectedCompareIds.length >= MAX_COMPARE_PROJECTS) {
            $("#compareSelectionMessage").html(
                '<div class="alert alert-warning py-2 mb-0 small">' +
                'Maximum of 4 projects can be compared at one time. Remove a selected project before adding another.' +
                '</div>'
            );
            return false;
        }
        selectedCompareIds.push(id);
        $("#compareSelectionMessage").empty();
    } else {
        if (existingIndex !== -1) {
            selectedCompareIds.splice(existingIndex, 1);
        }
        $("#compareSelectionMessage").empty();
    }

    syncCardControlsState();
    updateCompareToolbar();
    return true;
}

function clearCompareSelection() {
    selectedCompareIds = [];
    $("#compareSelectionMessage").empty();
    $("#sideBySideComparisonSection").addClass("d-none");
    $("#sideBySideComparisonBody").empty();
    syncCardControlsState();
    updateCompareToolbar();
}

function updateCompareToolbar() {
    const count = selectedCompareIds.length;
    $("#compareSelectionCount").text(
        count + " of " + MAX_COMPARE_PROJECTS + " selected (minimum " + MIN_COMPARE_PROJECTS + " required)"
    );
    $("#clearCompareBtn").prop("disabled", count === 0);
    $("#compareSelectedBtn").prop("disabled", count < MIN_COMPARE_PROJECTS);
}

function syncCardControlsState() {
    $("#projectContainer .project-card").each(function () {
        const id = Number($(this).data("project-id"));
        const isSaved = savedProjectIds.indexOf(id) !== -1;
        const isCompared = selectedCompareIds.indexOf(id) !== -1;

        const $saveBtn = $(this).find(".save-project-btn");
        $saveBtn.toggleClass("saved", isSaved);
        $saveBtn.attr("aria-pressed", isSaved ? "true" : "false");
        $saveBtn.text(isSaved ? "Saved" : "Save Project");

        const $cmpLabel = $(this).find(".compare-toggle-label");
        const $cmpCheck = $(this).find(".compare-toggle-checkbox");
        $cmpCheck.prop("checked", isCompared);
        $cmpLabel.toggleClass("selected", isCompared);
        $cmpLabel.find("span").text(isCompared ? "Selected" : "Compare");
    });
}


// Fetch missing ProjectDetailsDTO entries (reusing projectDetailsCache) and render comparison
function loadAndRenderSideBySideComparison() {
    if (selectedCompareIds.length < MIN_COMPARE_PROJECTS) {
        updateCompareToolbar();
        return;
    }

    const $section = $("#sideBySideComparisonSection");
    const $body = $("#sideBySideComparisonBody");
    $section.removeClass("d-none");

    const missingIds = selectedCompareIds.filter(function (id) {
        return !projectDetailsCache[id];
    });

    if (missingIds.length === 0) {
        const cachedList = selectedCompareIds.map(function (id) {
            return projectDetailsCache[id];
        });
        renderSideBySideComparison(cachedList);
        $section[0].scrollIntoView({ behavior: "smooth", block: "start" });
        return;
    }

    $body.html(
        '<div class="text-center py-4">' +
        '<div class="spinner-border text-primary" role="status" aria-hidden="true"></div>' +
        '<p class="mt-2 mb-0 text-muted">Loading project details for comparison...</p>' +
        '</div>'
    );
    $section[0].scrollIntoView({ behavior: "smooth", block: "start" });

    const requests = missingIds.map(function (id) {
        return $.ajax({
            url: API_URL + "/" + id + "/details",
            method: "GET",
            dataType: "json"
        }).done(function (details) {
            projectDetailsCache[id] = details;
        });
    });

    $.when.apply($, requests)
        .done(function () {
            const detailsList = selectedCompareIds.map(function (id) {
                return projectDetailsCache[id];
            }).filter(function (item) {
                return Boolean(item);
            });
            renderSideBySideComparison(detailsList);
        })
        .fail(function (xhr) {
            $body.html(
                '<div class="alert alert-danger mb-0">' +
                'Unable to load complete details for one or more selected projects. Please check whether the backend is running.' +
                '</div>'
            );
            console.error("Side-by-Side Comparison API Error:", xhr);
        });
}

function renderSideBySideComparison(detailsList) {
    if (!detailsList || detailsList.length < MIN_COMPARE_PROJECTS) {
        $("#sideBySideComparisonBody").html(
            renderEmptyState("Select at least 2 valid projects to view a side-by-side comparison.")
        );
        return;
    }

    const headerCells = detailsList.map(function (d) {
        const p = d.project || {};
        const id = Number(p.projectId);
        const name = escapeHTML(p.projectName || "Unnamed Project");
        const imgUrl = getProjectRepresentativeImage(id);

        return `
            <th scope="col" class="compare-project-header">
                <div class="compare-header-thumb">
                    <img src="${imgUrl}"
                         alt="Representative residential architecture illustration for ${name}"
                         loading="lazy"
                         onerror="this.remove();">
                </div>
                <div class="fw-bold mb-1" style="color: var(--rm-primary);">${name}</div>
                <div class="small text-muted mb-2">Project ID: ${escapeHTML(p.projectId)}</div>
                <div class="d-flex flex-wrap gap-1">
                    <button type="button" class="btn primary-btn btn-sm py-1 px-2"
                            onclick="showProjectDetails(${id})">
                        Details
                    </button>
                    <button type="button" class="btn btn-outline-secondary btn-sm py-1 px-2 remove-compare-col-btn"
                            data-project-id="${id}">
                        Remove
                    </button>
                </div>
            </th>
        `;
    }).join("");

    const colSpan = detailsList.length + 1;

    function buildGroupRow(title) {
        return `<tr class="compare-group-row"><td colspan="${colSpan}">${escapeHTML(title)}</td></tr>`;
    }

    function buildCompareRow(label, valueGetter, isHtml) {
        const rawValues = detailsList.map(function (d) {
            return valueGetter(d);
        });
        const normalizedSet = [];
        rawValues.forEach(function (v) {
            const norm = String(v === null || v === undefined ? "" : v).trim();
            if (normalizedSet.indexOf(norm) === -1) {
                normalizedSet.push(norm);
            }
        });
        const hasDiff = normalizedSet.length > 1;

        const cells = rawValues.map(function (val) {
            return `<td>${isHtml ? val : escapeHTML(val)}</td>`;
        }).join("");

        const diffBadge = hasDiff ? '<br><span class="compare-diff-pill">Differs</span>' : "";
        return `
            <tr class="${hasDiff ? "compare-row-diff" : ""}">
                <th scope="row" class="compare-attr-col">${escapeHTML(label)}${diffBadge}</th>
                ${cells}
            </tr>
        `;
    }

    const rowsHtml = [
        buildGroupRow("Project Information"),
        buildCompareRow("Project Name", function (d) { return (d.project && d.project.projectName) || null; }),
        buildCompareRow("Project ID", function (d) { return d.project ? d.project.projectId : null; }),
        buildCompareRow("Project Type", function (d) { return d.project ? d.project.projectType : null; }),
        buildCompareRow("Project Status", function (d) { return d.project ? d.project.projectStatus : null; }),
        buildCompareRow("Promoter Name", function (d) { return d.promoter ? d.promoter.promoterName : null; }),

        buildGroupRow("Location"),
        buildCompareRow("State", function (d) { return d.location ? d.location.state : null; }),
        buildCompareRow("District", function (d) { return d.location ? d.location.district : null; }),
        buildCompareRow("Taluka / Locality", function (d) {
            return d.location ? formatPair(d.location.taluka, d.location.locality) : null;
        }),
        buildCompareRow("Pincode", function (d) { return d.location ? d.location.pincode : null; }),

        buildGroupRow("Possession Timeline"),
        buildCompareRow("Original Proposed Completion", function (d) {
            return d.project ? formatDate(d.project.originalProposedCompletion) : "Not available";
        }, true),
        buildCompareRow("Proposed Completion", function (d) {
            return d.project ? formatDate(d.project.proposedCompletion) : "Not available";
        }, true),
        buildCompareRow("Revised Proposed Completion", function (d) {
            return d.project ? formatDate(d.project.revisedProposedCompletion) : "Not available";
        }, true),
        buildCompareRow("Actual Completion", function (d) {
            return d.project ? formatDate(d.project.actualCompletion) : "Not available";
        }, true),
        buildCompareRow("Extension Duration (Days)", function (d) {
            const p = d.project || {};
            const base = parseIsoDate(p.originalProposedCompletion) || parseIsoDate(p.proposedCompletion);
            const rev = parseIsoDate(p.revisedProposedCompletion);
            if (!base || !rev) {
                return "Not available";
            }
            const days = Math.round((rev.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
            if (days === 0) {
                return "0 days (Unchanged)";
            }
            return days > 0 ? (days + " day(s) extended") : (Math.abs(days) + " day(s) earlier");
        }),

        buildGroupRow("Project Details"),
        buildCompareRow("Land Area", function (d) {
            return d.project ? formatArea(d.project.landAreaSqm) : "Not available";
        }, true),
        buildCompareRow("Number of Buildings", function (d) {
            const p = d.project || {};
            const bldgs = d.buildings || [];
            if (p.totalBuildingCount !== null && p.totalBuildingCount !== undefined) {
                return p.totalBuildingCount + " (Records: " + bldgs.length + ")";
            }
            return bldgs.length > 0 ? String(bldgs.length) : "Not available";
        }),
        buildCompareRow("Apartment / Unit Info", function (d) {
            const apts = d.apartmentTypes || [];
            if (apts.length === 0) {
                return "0 unit configurations";
            }
            let totalUnits = 0;
            let bookedUnits = 0;
            let hasUnitCounts = false;
            apts.forEach(function (u) {
                if (typeof u.apartmentCount === "number") {
                    totalUnits += u.apartmentCount;
                    hasUnitCounts = true;
                }
                if (typeof u.bookedApartmentCount === "number") {
                    bookedUnits += u.bookedApartmentCount;
                }
            });
            return apts.length + " configuration(s)" +
                (hasUnitCounts ? (" (" + totalUnits + " units, " + bookedUnits + " booked)") : "");
        }),
        buildCompareRow("Development Work Info", function (d) {
            const works = d.developmentWorks || [];
            if (works.length === 0) {
                return "0 facility records";
            }
            const availableCount = works.filter(function (w) { return w.available === true; }).length;
            return works.length + " record(s) (" + availableCount + " marked available)";
        }),
        buildCompareRow("Cost Details", function (d) {
            const costs = d.costDetails || [];
            return costs.length + " cost item(s) recorded";
        }),
        buildCompareRow("Parking Information", function (d) {
            const parking = d.parkingSummaries || [];
            if (parking.length === 0) {
                return "0 parking records";
            }
            const parts = parking.map(function (pk) {
                return (pk.parkingType || "Parking") + ": " +
                    (pk.proposedCount ?? "Not available") + " proposed / " +
                    (pk.bookedCount ?? "Not available") + " booked";
            });
            return parts.join("; ");
        }),

        buildGroupRow("Documents & Verification"),
        buildCompareRow("Recorded Project Documents", function (d) {
            const docs = d.documents || [];
            if (docs.length === 0) {
                return "0 recorded documents";
            }
            const uploaded = docs.filter(function (doc) {
                return String(doc.documentStatus || "").toLowerCase() === "uploaded";
            }).length;
            return docs.length + " record(s) (" + uploaded + " Uploaded)";
        }),
        buildCompareRow("Extension Certificate Record", function (d) {
            const docs = d.documents || [];
            const ext = docs.filter(function (doc) {
                const text = ((doc.documentType || "") + " " + (doc.documentName || "")).toLowerCase();
                return doc.extensionCertificate === true || text.includes("extension");
            });
            return ext.length > 0 ? ("Available (" + ext.length + " record(s))") : "Not available";
        }),
        buildCompareRow("Bank Account Record", function (d) {
            const banks = d.bankAccounts || [];
            if (banks.length === 0) {
                return "Not available";
            }
            return "Available (" + (banks[0].bankName || "Recorded") + ")";
        }),
        buildCompareRow("Litigation Flag (Database)", function (d) {
            const p = d.project || {};
            if (p.litigationFlag === null || p.litigationFlag === undefined) {
                return "Not available";
            }
            return formatBoolean(p.litigationFlag) + " (Verify independently; case list not in API)";
        }),
        buildCompareRow("Co-Promoter / Land Owner Flags", function (d) {
            const p = d.project || {};
            return "Co-Promoter: " + formatBoolean(p.coPromoterFlag) +
                " | Land Owner: " + formatBoolean(p.landOwnerInvestorFlag);
        })
    ].join("");

    const tableHtml = `
        <div class="side-compare-scroll">
            <table class="table table-bordered side-compare-table">
                <thead>
                    <tr>
                        <th scope="col" class="compare-attr-col">Attribute</th>
                        ${headerCells}
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        </div>
    `;

    $("#sideBySideComparisonBody").html(tableHtml);
}


// Helper formatters
function formatBoolean(value) {
    if (value === true) {
        return "Yes";
    }
    if (value === false) {
        return "No";
    }
    return "Not available";
}

function parseIsoDate(value) {
    if (value === null || value === undefined || value === "") {
        return null;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value).trim());
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(year, month - 1, day);
    if (
        Number.isNaN(parsed.getTime()) ||
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        return null;
    }
    parsed.setHours(0, 0, 0, 0);
    return parsed;
}

function formatDate(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }
    const str = String(value).trim();
    const parsed = parseIsoDate(str);
    if (!parsed) {
        return escapeHTML(str);
    }
    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatArea(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }
    return escapeHTML(value) + " sqm";
}

function formatPercent(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }
    return escapeHTML(value) + "%";
}

function formatCurrency(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
        return escapeHTML(value);
    }
    return "&#8377; " + num.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatPair(first, second) {
    const a = (first !== null && first !== undefined && String(first).trim() !== "") ? String(first).trim() : null;
    const b = (second !== null && second !== undefined && String(second).trim() !== "") ? String(second).trim() : null;
    if (a && b) {
        return a + " / " + b;
    }
    return a || b || "Not available";
}

function formatAddressParts(parts) {
    const clean = parts.filter(function (part) {
        return part !== null && part !== undefined && String(part).trim() !== "";
    });
    return clean.length > 0 ? clean.join(", ") : "Not available";
}


// Safely display values received from the API
function escapeHTML(value) {

    if (value === null || value === undefined || value === "") {
        return "Not available";
    }

    return $("<div>").text(String(value)).html();
}
