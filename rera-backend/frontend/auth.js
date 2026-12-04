(function (window, $) {
    "use strict";

    const AUTH_API_BASE = "http://localhost:8082";
    const THEME_STORAGE_KEY = "rera_mitra_theme";
    const SAVED_PROJECTS_STORAGE_KEY = "rera_mitra_saved_project_ids";
    const ALLOWED_RADII = [5, 10, 25, 50, 100];

    let isAuthSubmitting = false;
    let preferredLocationCounter = 0;

    function getStoredTheme() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            return saved === "dark" ? "dark" : "light";
        } catch (e) {
            return "light";
        }
    }

    function applyTheme(theme) {
        const normalized = theme === "dark" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", normalized);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, normalized);
        } catch (e) {
            // Ignore storage restrictions
        }
        const $toggleBtn = $("#themeToggleBtn");
        if ($toggleBtn.length) {
            const label = normalized === "dark" ? "Light Theme" : "Dark Theme";
            $toggleBtn.text(label);
            $toggleBtn.attr("aria-pressed", normalized === "dark" ? "true" : "false");
            $toggleBtn.attr("title", normalized === "dark" ? "Switch to light theme" : "Switch to dark theme");
        }
    }

    // Apply saved theme immediately before DOM ready to prevent flash
    applyTheme(getStoredTheme());

    function escapeHtml(value) {
        if (value === null || value === undefined) {
            return "";
        }
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function readXsrfCookie() {
        const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
        return match ? decodeURIComponent(match[1]) : "";
    }

    function fetchCsrfToken() {
        return $.ajax({
            url: AUTH_API_BASE + "/api/auth/csrf",
            method: "GET",
            dataType: "json",
            xhrFields: { withCredentials: true }
        }).then(function (data) {
            if (data && data.token) {
                return data.token;
            }
            return readXsrfCookie();
        });
    }

    function fetchSession() {
        return $.ajax({
            url: AUTH_API_BASE + "/api/auth/session",
            method: "GET",
            dataType: "json",
            xhrFields: { withCredentials: true }
        });
    }

    function loadGuestSavedProjectIds() {
        try {
            const raw = localStorage.getItem(SAVED_PROJECTS_STORAGE_KEY);
            if (!raw) {
                return [];
            }
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                return [];
            }
            const uniqueIds = [];
            parsed.forEach(function (val) {
                const num = Number(val);
                if (Number.isInteger(num) && num > 0 && uniqueIds.indexOf(num) === -1) {
                    uniqueIds.push(num);
                }
            });
            return uniqueIds;
        } catch (e) {
            return [];
        }
    }

    function syncGuestSavedProjects() {
        const guestIds = loadGuestSavedProjectIds();
        if (guestIds.length === 0) {
            return $.Deferred().resolve({ skipped: true, synced: false }).promise();
        }

        const deferred = $.Deferred();
        fetchCsrfToken()
            .done(function (csrfToken) {
                $.ajax({
                    url: AUTH_API_BASE + "/api/user/saved-projects/sync",
                    method: "POST",
                    contentType: "application/json",
                    dataType: "json",
                    data: JSON.stringify({ projectIds: guestIds }),
                    xhrFields: { withCredentials: true },
                    headers: { "X-XSRF-TOKEN": csrfToken || readXsrfCookie() },
                    success: function (syncResp) {
                        try {
                            localStorage.removeItem(SAVED_PROJECTS_STORAGE_KEY);
                        } catch (e) {
                            // Ignore storage removal errors
                        }
                        deferred.resolve({ skipped: false, synced: true, response: syncResp });
                    },
                    error: function () {
                        // Preserve guest saved IDs in localStorage so synchronization can be retried
                        deferred.resolve({ skipped: false, synced: false });
                    }
                });
            })
            .fail(function () {
                // Preserve guest saved IDs in localStorage on CSRF fetch failure
                deferred.resolve({ skipped: false, synced: false });
            });

        return deferred.promise();
    }

    function getUserInitials(fullName) {
        const cleaned = (fullName || "").trim();
        if (!cleaned) {
            return "U";
        }
        const parts = cleaned.split(/\s+/);
        if (parts.length === 1) {
            return parts[0].substring(0, 2).toUpperCase();
        }
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    function getCurrentPageName() {
        const path = window.location.pathname || "";
        const segments = path.split("/");
        return (segments[segments.length - 1] || "index.html").toLowerCase();
    }

    function renderGuestNavbar($container) {
        const guestMode = ($container.attr("data-guest-nav") || "both").toLowerCase();
        const currentPage = getCurrentPageName();
        const loginActive = currentPage === "login.html" ? "active" : "";
        const signupActive = currentPage === "register.html" ? "active" : "";

        if (guestMode === "none") {
            $container.empty();
            return;
        }
        if (guestMode === "signup-only") {
            $container.html(
                '<div class="d-flex flex-wrap align-items-center gap-2">' +
                    '<a href="register.html" id="navSignupLink" class="nav-auth-signup-btn ' + signupActive + '">Sign Up</a>' +
                '</div>'
            );
            return;
        }
        if (guestMode === "login-only") {
            $container.html(
                '<div class="d-flex flex-wrap align-items-center gap-2">' +
                    '<a href="login.html" id="navLoginLink" class="nav-auth-login-btn ' + loginActive + '">Login</a>' +
                '</div>'
            );
            return;
        }

        $container.html(
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
                '<a href="login.html" id="navLoginLink" class="nav-auth-login-btn ' + loginActive + '">Login</a>' +
                '<a href="register.html" id="navSignupLink" class="nav-auth-signup-btn ' + signupActive + '">Sign Up</a>' +
            '</div>'
        );
    }

    function renderAuthenticatedNavbar($container, user) {
        const displayName = escapeHtml(user.fullName || user.email || "Account");
        const emailText = escapeHtml(user.email || "");
        const initials = escapeHtml(getUserInitials(user.fullName || user.email));

        $container.html(
            '<div class="dropdown">' +
                '<button class="btn nav-user-toggle dropdown-toggle" type="button" id="userAccountDropdown" ' +
                        'data-bs-toggle="dropdown" aria-expanded="false">' +
                    '<span class="nav-user-initials" aria-hidden="true">' + initials + '</span>' +
                    '<span>' + displayName + '</span>' +
                '</button>' +
                '<ul class="dropdown-menu dropdown-menu-end nav-user-menu" aria-labelledby="userAccountDropdown">' +
                    '<li>' +
                        '<div class="dropdown-header">' +
                            '<div class="fw-bold">' + displayName + '</div>' +
                            '<div class="small text-muted">' + emailText + '</div>' +
                        '</div>' +
                    '</li>' +
                    '<li><hr class="dropdown-divider"></li>' +
                    '<li><button type="button" class="dropdown-item" id="navProfileBtn">Profile</button></li>' +
                    '<li><button type="button" class="dropdown-item text-danger" id="navLogoutBtn">Logout</button></li>' +
                '</ul>' +
            '</div>'
        );
    }

    function refreshNavbarAuthState() {
        const $container = $("#navAuthContainer");
        if ($container.length === 0) {
            return $.Deferred().resolve(null).promise();
        }

        return fetchSession()
            .done(function (sessionData) {
                if (sessionData && sessionData.authenticated && sessionData.user) {
                    renderAuthenticatedNavbar($container, sessionData.user);
                } else {
                    renderGuestNavbar($container);
                }
            })
            .fail(function () {
                renderGuestNavbar($container);
            });
    }

    function ensureProfileModal() {
        if ($("#accountProfileModal").length > 0) {
            return;
        }
        const modalHtml =
            '<div class="modal fade" id="accountProfileModal" tabindex="-1" aria-labelledby="accountProfileModalTitle" aria-hidden="true">' +
                '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
                    '<div class="modal-content">' +
                        '<div class="modal-header details-modal-header">' +
                            '<h5 class="modal-title mb-0" id="accountProfileModalTitle">Account Profile</h5>' +
                            '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>' +
                        '</div>' +
                        '<div class="modal-body" id="accountProfileModalBody"></div>' +
                        '<div class="modal-footer details-modal-footer">' +
                            '<button type="button" class="btn btn-outline-secondary btn-sm px-3" data-bs-dismiss="modal">Close</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
        $("body").append(modalHtml);
    }

    function openProfileSummaryModal() {
        ensureProfileModal();
        const modalEl = document.getElementById("accountProfileModal");
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

        $("#accountProfileModalBody").html(
            '<div class="text-center py-4">' +
                '<div class="spinner-border text-secondary" role="status" aria-hidden="true"></div>' +
                '<p class="mt-2 mb-0 text-muted">Loading profile details...</p>' +
            '</div>'
        );
        modal.show();

        $.ajax({
            url: AUTH_API_BASE + "/api/user/profile",
            method: "GET",
            dataType: "json",
            xhrFields: { withCredentials: true },
            success: function (profile) {
                const resLoc = profile.residentialLocation;
                const prefLocs = Array.isArray(profile.preferredLocations) ? profile.preferredLocations : [];

                const resHtml = resLoc
                    ? '<div class="small">' +
                        escapeHtml([resLoc.locality, resLoc.city, resLoc.district, resLoc.state, resLoc.country].filter(Boolean).join(", ")) +
                        (resLoc.pincode ? ' - PIN ' + escapeHtml(resLoc.pincode) : '') +
                      '</div>'
                    : '<div class="small text-muted">Not set yet.</div>';

                let prefHtml = '<div class="small text-muted">No preferred search locations saved yet.</div>';
                if (prefLocs.length > 0) {
                    prefHtml = '<ul class="mb-0 ps-3 small">';
                    prefLocs.forEach(function (loc) {
                        const text = [loc.locality, loc.city, loc.district, loc.state].filter(Boolean).join(", ");
                        prefHtml += '<li>' + escapeHtml(text || "Preferred Area") +
                            (loc.pincode ? ' (PIN ' + escapeHtml(loc.pincode) + ')' : '') + '</li>';
                    });
                    prefHtml += '</ul>';
                }

                $("#accountProfileModalBody").html(
                    '<div class="row g-3">' +
                        '<div class="col-md-6">' +
                            '<div class="auth-section-card mb-0 h-100">' +
                                '<h6 class="fw-bold mb-2">Personal Details</h6>' +
                                '<div class="small mb-1"><strong>Full Name:</strong> ' + escapeHtml(profile.fullName) + '</div>' +
                                '<div class="small mb-1"><strong>Email:</strong> ' + escapeHtml(profile.email) + '</div>' +
                                '<div class="small mb-1"><strong>Mobile:</strong> ' + escapeHtml(profile.mobileNumber) + '</div>' +
                                '<div class="small mb-1"><strong>Occupation:</strong> ' + escapeHtml(profile.occupation || "Not specified") + '</div>' +
                                '<div class="small mb-1"><strong>Preferred Language:</strong> ' + escapeHtml(profile.preferredLanguage || "Not specified") + '</div>' +
                                '<div class="small"><strong>Search Radius:</strong> ' + escapeHtml(profile.preferredRadiusKm || 10) + ' km</div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="col-md-6">' +
                            '<div class="auth-section-card mb-0 h-100">' +
                                '<h6 class="fw-bold mb-2">Residential Location</h6>' +
                                resHtml +
                                '<h6 class="fw-bold mt-3 mb-2">Preferred Search Locations</h6>' +
                                prefHtml +
                            '</div>' +
                        '</div>' +
                    '</div>'
                );
            },
            error: function (xhr) {
                const msg = (xhr.responseJSON && xhr.responseJSON.message)
                    ? xhr.responseJSON.message
                    : "Unable to load account profile. Please sign in again.";
                $("#accountProfileModalBody").html(
                    '<div class="alert alert-danger mb-0">' + escapeHtml(msg) + '</div>'
                );
            }
        });
    }

    function logoutUser() {
        return fetchCsrfToken().then(function (csrfToken) {
            return $.ajax({
                url: AUTH_API_BASE + "/api/auth/logout",
                method: "POST",
                dataType: "json",
                xhrFields: { withCredentials: true },
                headers: { "X-XSRF-TOKEN": csrfToken || readXsrfCookie() }
            });
        }).always(function () {
            refreshNavbarAuthState();
        });
    }

    function showAuthAlert($alertBox, type, message, fieldErrorList) {
        if (!$alertBox || $alertBox.length === 0) {
            return;
        }
        let html = '<div>' + escapeHtml(message) + '</div>';
        if (Array.isArray(fieldErrorList) && fieldErrorList.length > 0) {
            html += '<ul class="mb-0 mt-2 ps-3 small">';
            fieldErrorList.forEach(function (errMsg) {
                html += '<li>' + escapeHtml(errMsg) + '</li>';
            });
            html += '</ul>';
        }
        $alertBox
            .removeClass("d-none alert-danger alert-success alert-warning")
            .addClass("alert-" + type)
            .html(html);
    }

    function hideAuthAlert($alertBox) {
        if ($alertBox && $alertBox.length > 0) {
            $alertBox.addClass("d-none").empty();
        }
    }

    function clearFormValidation($form) {
        $form.find(".is-invalid").removeClass("is-invalid");
        $form.find(".invalid-feedback").text("");
    }

    function setFieldError($input, message) {
        $input.addClass("is-invalid");
        let $feedback = $input.siblings(".invalid-feedback").first();
        if ($feedback.length === 0) {
            const $group = $input.closest(".input-group");
            if ($group.length > 0) {
                $feedback = $group.siblings(".invalid-feedback").first();
            }
        }
        $feedback.text(message);
    }

    function parseBackendError(xhr, fallbackMessage) {
        const json = xhr && xhr.responseJSON ? xhr.responseJSON : null;
        let mainMessage = fallbackMessage;
        const details = [];

        if (json) {
            if (json.message) {
                mainMessage = json.message;
            }
            if (json.errors && typeof json.errors === "object") {
                Object.keys(json.errors).forEach(function (key) {
                    if (json.errors[key]) {
                        details.push(json.errors[key]);
                    }
                });
            }
        }
        return { message: mainMessage, details: details };
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidIndianMobile(mobile) {
        return /^[6-9]\d{9}$/.test(mobile);
    }

    function isValidPincode(pin) {
        return /^\d{6}$/.test(pin);
    }

    function initLoginPage() {
        const $form = $("#loginForm");
        if ($form.length === 0) {
            return;
        }

        const $alert = $("#authAlert");
        const $submitBtn = $("#loginSubmitBtn");

        $form.on("submit", function (e) {
            e.preventDefault();
            if (isAuthSubmitting) {
                return;
            }

            clearFormValidation($form);
            hideAuthAlert($alert);

            const $email = $("#loginEmail");
            const $password = $("#loginPassword");
            const email = ($email.val() || "").trim();
            const password = $password.val() || "";

            let valid = true;
            if (!email) {
                setFieldError($email, "Email address is required.");
                valid = false;
            } else if (!isValidEmail(email)) {
                setFieldError($email, "Please enter a valid email address.");
                valid = false;
            }

            if (!password) {
                setFieldError($password, "Password is required.");
                valid = false;
            }

            if (!valid) {
                showAuthAlert($alert, "danger", "Please fix the highlighted fields before signing in.");
                return;
            }

            isAuthSubmitting = true;
            $submitBtn.prop("disabled", true).text("Signing In...");

            fetchCsrfToken()
                .done(function (csrfToken) {
                    $.ajax({
                        url: AUTH_API_BASE + "/api/auth/login",
                        method: "POST",
                        contentType: "application/json",
                        dataType: "json",
                        data: JSON.stringify({ email: email, password: password }),
                        xhrFields: { withCredentials: true },
                        headers: { "X-XSRF-TOKEN": csrfToken || readXsrfCookie() },
                        success: function () {
                            syncGuestSavedProjects().always(function () {
                                window.location.href = "projects.html";
                            });
                        },
                        error: function (xhr) {
                            const err = parseBackendError(xhr, "Invalid email or password.");
                            showAuthAlert($alert, "danger", err.message, err.details);
                            isAuthSubmitting = false;
                            $submitBtn.prop("disabled", false).text("Sign In");
                        }
                    });
                })
                .fail(function () {
                    showAuthAlert($alert, "danger", "Unable to reach the authentication server. Verify the backend is running on port 8082.");
                    isAuthSubmitting = false;
                    $submitBtn.prop("disabled", false).text("Sign In");
                });
        });
    }

    function createPreferredLocationRowHtml(index) {
        return (
            '<div class="preferred-loc-item" data-pref-index="' + index + '">' +
                '<div class="preferred-loc-item-header">' +
                    '<span class="fw-semibold small pref-row-title">Preferred Location #' + (index + 1) + '</span>' +
                    '<button type="button" class="btn btn-outline-danger btn-sm remove-pref-loc-btn">Remove</button>' +
                '</div>' +
                '<div class="row g-2">' +
                    '<div class="col-md-4">' +
                        '<label class="form-label small fw-semibold" for="prefState_' + index + '">State</label>' +
                        '<input type="text" class="form-control form-control-sm pref-state" id="prefState_' + index + '" maxlength="100" placeholder="e.g., Maharashtra">' +
                    '</div>' +
                    '<div class="col-md-4">' +
                        '<label class="form-label small fw-semibold" for="prefDistrict_' + index + '">District</label>' +
                        '<input type="text" class="form-control form-control-sm pref-district" id="prefDistrict_' + index + '" maxlength="100" placeholder="e.g., Pune">' +
                    '</div>' +
                    '<div class="col-md-4">' +
                        '<label class="form-label small fw-semibold" for="prefCity_' + index + '">City</label>' +
                        '<input type="text" class="form-control form-control-sm pref-city" id="prefCity_' + index + '" maxlength="100" placeholder="e.g., Pune">' +
                    '</div>' +
                    '<div class="col-md-8">' +
                        '<label class="form-label small fw-semibold" for="prefLocality_' + index + '">Locality</label>' +
                        '<input type="text" class="form-control form-control-sm pref-locality" id="prefLocality_' + index + '" maxlength="150" placeholder="e.g., Baner">' +
                    '</div>' +
                    '<div class="col-md-4">' +
                        '<label class="form-label small fw-semibold" for="prefPincode_' + index + '">PIN Code</label>' +
                        '<input type="text" class="form-control form-control-sm pref-pincode" id="prefPincode_' + index + '" maxlength="6" inputmode="numeric" placeholder="6-digit PIN">' +
                        '<div class="invalid-feedback"></div>' +
                    '</div>' +
                '</div>' +
            '</div>'
        );
    }

    function renumberPreferredLocationRows() {
        $("#preferredLocationsContainer .preferred-loc-item").each(function (idx) {
            $(this).find(".pref-row-title").text("Preferred Location #" + (idx + 1));
        });
    }

    function initRegisterPage() {
        const $form = $("#registerForm");
        if ($form.length === 0) {
            return;
        }

        const $alert = $("#authAlert");
        const $submitBtn = $("#registerSubmitBtn");
        const $prefContainer = $("#preferredLocationsContainer");

        // Provide one empty optional row initially so users can fill or remove it immediately
        if ($prefContainer.children().length === 0) {
            $prefContainer.append(createPreferredLocationRowHtml(preferredLocationCounter++));
        }

        $("#addPreferredLocationBtn").on("click", function () {
            $prefContainer.append(createPreferredLocationRowHtml(preferredLocationCounter++));
            renumberPreferredLocationRows();
        });

        $prefContainer.on("click", ".remove-pref-loc-btn", function () {
            $(this).closest(".preferred-loc-item").remove();
            renumberPreferredLocationRows();
        });

        $form.on("submit", function (e) {
            e.preventDefault();
            if (isAuthSubmitting) {
                return;
            }

            clearFormValidation($form);
            hideAuthAlert($alert);

            const $fullName = $("#regFullName");
            const $email = $("#regEmail");
            const $mobile = $("#regMobileNumber");
            const $password = $("#regPassword");
            const $confirmPassword = $("#regConfirmPassword");
            const $occupation = $("#regOccupation");
            const $preferredLanguage = $("#regPreferredLanguage");
            const $radius = $("#regPreferredRadiusKm");

            const fullName = ($fullName.val() || "").trim();
            const email = ($email.val() || "").trim();
            const mobileNumber = ($mobile.val() || "").trim();
            const password = $password.val() || "";
            const confirmPassword = $confirmPassword.val() || "";
            const occupation = ($occupation.val() || "").trim();
            const preferredLanguage = ($preferredLanguage.val() || "").trim();
            const preferredRadiusKm = Number($radius.val());

            let valid = true;

            if (!fullName) {
                setFieldError($fullName, "Full name is required.");
                valid = false;
            } else if (fullName.length > 150) {
                setFieldError($fullName, "Full name must not exceed 150 characters.");
                valid = false;
            }

            if (!email) {
                setFieldError($email, "Email address is required.");
                valid = false;
            } else if (!isValidEmail(email)) {
                setFieldError($email, "Please enter a valid email address.");
                valid = false;
            }

            if (!mobileNumber) {
                setFieldError($mobile, "Mobile number is required.");
                valid = false;
            } else if (!isValidIndianMobile(mobileNumber)) {
                setFieldError($mobile, "Enter a valid 10-digit Indian mobile number starting with 6-9.");
                valid = false;
            }

            if (!password) {
                setFieldError($password, "Password is required.");
                valid = false;
            } else if (password.length < 8) {
                setFieldError($password, "Password must be at least 8 characters long.");
                valid = false;
            }

            if (!confirmPassword) {
                setFieldError($confirmPassword, "Please confirm your password.");
                valid = false;
            } else if (password !== confirmPassword) {
                setFieldError($confirmPassword, "Password and confirm password do not match.");
                valid = false;
            }

            if (ALLOWED_RADII.indexOf(preferredRadiusKm) === -1) {
                setFieldError($radius, "Preferred radius must be 5, 10, 25, 50, or 100 km.");
                valid = false;
            }

            // Optional Residential Location
            const $resCountry = $("#resCountry");
            const $resState = $("#resState");
            const $resDistrict = $("#resDistrict");
            const $resCity = $("#resCity");
            const $resLocality = $("#resLocality");
            const $resPincode = $("#resPincode");

            const resCountry = ($resCountry.val() || "").trim();
            const resState = ($resState.val() || "").trim();
            const resDistrict = ($resDistrict.val() || "").trim();
            const resCity = ($resCity.val() || "").trim();
            const resLocality = ($resLocality.val() || "").trim();
            const resPincode = ($resPincode.val() || "").trim();

            const hasAnyResidentialInput = Boolean(
                resState || resDistrict || resCity || resLocality || resPincode ||
                (resCountry && resCountry.toLowerCase() !== "india")
            );

            let residentialLocation = null;
            if (hasAnyResidentialInput) {
                if (!resCountry) {
                    setFieldError($resCountry, "Country is required when adding a residential location.");
                    valid = false;
                }
                if (!resState) {
                    setFieldError($resState, "State is required when adding a residential location.");
                    valid = false;
                }
                if (!resDistrict) {
                    setFieldError($resDistrict, "District is required when adding a residential location.");
                    valid = false;
                }
                if (!resCity) {
                    setFieldError($resCity, "City is required when adding a residential location.");
                    valid = false;
                }
                if (!resPincode) {
                    setFieldError($resPincode, "PIN code is required when adding a residential location.");
                    valid = false;
                } else if (!isValidPincode(resPincode)) {
                    setFieldError($resPincode, "PIN code must be a valid 6-digit number.");
                    valid = false;
                }

                residentialLocation = {
                    country: resCountry,
                    state: resState,
                    district: resDistrict,
                    city: resCity,
                    locality: resLocality || null,
                    pincode: resPincode,
                    locationSource: "MANUAL"
                };
            }

            // Optional Preferred Project-Search Locations
            const preferredLocations = [];
            $prefContainer.find(".preferred-loc-item").each(function () {
                const $row = $(this);
                const state = ($row.find(".pref-state").val() || "").trim();
                const district = ($row.find(".pref-district").val() || "").trim();
                const city = ($row.find(".pref-city").val() || "").trim();
                const locality = ($row.find(".pref-locality").val() || "").trim();
                const $pinInput = $row.find(".pref-pincode");
                const pincode = ($pinInput.val() || "").trim();

                if (!state && !district && !city && !locality && !pincode) {
                    return;
                }

                if (pincode && !isValidPincode(pincode)) {
                    setFieldError($pinInput, "PIN code must be a valid 6-digit number.");
                    valid = false;
                    return;
                }

                preferredLocations.push({
                    state: state || null,
                    district: district || null,
                    city: city || null,
                    locality: locality || null,
                    pincode: pincode || null
                });
            });

            if (!valid) {
                showAuthAlert($alert, "danger", "Please review the highlighted fields before submitting.");
                return;
            }

            const payload = {
                fullName: fullName,
                email: email,
                mobileNumber: mobileNumber,
                password: password,
                confirmPassword: confirmPassword,
                occupation: occupation || null,
                preferredLanguage: preferredLanguage || null,
                preferredRadiusKm: preferredRadiusKm
            };

            if (residentialLocation) {
                payload.residentialLocation = residentialLocation;
            }
            if (preferredLocations.length > 0) {
                payload.preferredLocations = preferredLocations;
            }

            isAuthSubmitting = true;
            $submitBtn.prop("disabled", true).text("Creating Account...");

            fetchCsrfToken()
                .done(function (csrfToken) {
                    $.ajax({
                        url: AUTH_API_BASE + "/api/auth/register",
                        method: "POST",
                        contentType: "application/json",
                        dataType: "json",
                        data: JSON.stringify(payload),
                        xhrFields: { withCredentials: true },
                        headers: { "X-XSRF-TOKEN": csrfToken || readXsrfCookie() },
                        success: function () {
                            // Verify session state established by backend without re-calling login
                            fetchSession()
                                .always(function () {
                                    syncGuestSavedProjects().always(function () {
                                        window.location.href = "projects.html";
                                    });
                                });
                        },
                        error: function (xhr) {
                            const err = parseBackendError(xhr, "Unable to complete registration. Please check your details.");
                            showAuthAlert($alert, "danger", err.message, err.details);
                            isAuthSubmitting = false;
                            $submitBtn.prop("disabled", false).text("Create Account");
                        }
                    });
                })
                .fail(function () {
                    showAuthAlert($alert, "danger", "Unable to reach the authentication server. Verify the backend is running on port 8082.");
                    isAuthSubmitting = false;
                    $submitBtn.prop("disabled", false).text("Create Account");
                });
        });
    }

    $(document).ready(function () {
        applyTheme(getStoredTheme());

        $(document).on("click", "#themeToggleBtn", function () {
            const next = getStoredTheme() === "dark" ? "light" : "dark";
            applyTheme(next);
        });

        $(document).on("click", ".password-toggle-btn", function () {
            const targetSelector = $(this).data("target");
            const $input = $(targetSelector);
            if ($input.length === 0) {
                return;
            }
            const isHidden = $input.attr("type") === "password";
            $input.attr("type", isHidden ? "text" : "password");
            $(this).text(isHidden ? "Hide" : "Show");
            $(this).attr("aria-label", isHidden ? "Hide password" : "Show password");
        });

        $(document).on("click", "#navProfileBtn", function () {
            openProfileSummaryModal();
        });

        $(document).on("click", "#navLogoutBtn", function () {
            logoutUser();
        });

        refreshNavbarAuthState();
        initLoginPage();
        initRegisterPage();
    });

    window.ReraAuth = {
        AUTH_API_BASE: AUTH_API_BASE,
        fetchCsrfToken: fetchCsrfToken,
        fetchSession: fetchSession,
        refreshNavbarAuthState: refreshNavbarAuthState,
        syncGuestSavedProjects: syncGuestSavedProjects,
        logoutUser: logoutUser,
        getTheme: getStoredTheme,
        setTheme: applyTheme
    };
})(window, window.jQuery);
