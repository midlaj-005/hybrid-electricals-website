(function () {
    const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
    const FALLBACK_EMAIL = "hybridelectricalsllc@gmail.com";
    const SUCCESS_TEXT = "Transmission dispatched. Hybrid Electricals LLC-O.P.C. will respond within 4 hours.";

    function getAccessKey(form) {
        const envKey = (window.__WEB3FORMS_KEY__ || "").trim();
        const attrKey = (form.dataset.accessKey || "").trim();
        return envKey || attrKey;
    }

    function createFeedbackIcon(isSuccess) {
        if (isSuccess) {
            return (
                '<svg class="form-feedback__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="12" cy="12" r="10"></circle>' +
                '<path d="M9 12l2 2 4-4"></path></svg>'
            );
        }
        return (
            '<svg class="form-feedback__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="10"></circle>' +
            '<line x1="12" y1="8" x2="12" y2="12"></line>' +
            '<line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
        );
    }

    function showFeedback(feedbackEl, type, htmlMessage) {
        if (!feedbackEl) return;
        feedbackEl.className = "form-feedback form-feedback--" + type;
        feedbackEl.innerHTML = createFeedbackIcon(type === "success") + "<div>" + htmlMessage + "</div>";
        feedbackEl.hidden = false;
    }

    function clearFeedback(feedbackEl) {
        if (!feedbackEl) return;
        feedbackEl.hidden = true;
        feedbackEl.textContent = "";
        feedbackEl.className = "form-feedback";
    }

    function prefillProductFromQuery(form) {
        const params = new URLSearchParams(window.location.search);
        const requested = (params.get("product") || params.get("brand") || "").trim();
        if (!requested) return;
        const productInput = form.querySelector('[name="product"], [name="brand"]');
        if (productInput && !productInput.value) {
            productInput.value = requested;
        }
    }

    function buildPayload(form, accessKey) {
        const formData = new FormData(form);
        const payload = {
            access_key: accessKey,
            subject: "New Enquiry / Quote Request - Hybrid Electricals LLC-O.P.C.",
            from_name: "Hybrid Electricals Website",
            name: String(formData.get("name") || "").trim(),
            email: String(formData.get("email") || "").trim(),
            message: String(formData.get("message") || "").trim()
        };

        const phone = String(formData.get("phone") || "").trim();
        if (phone) payload.phone = phone;

        const product = String(formData.get("product") || formData.get("brand") || "").trim();
        if (product) payload.product = product;

        return payload;
    }

    function bindContactForm(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        const feedbackEl = form.querySelector(".form-feedback");
        const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : "Send Enquiry &nearr;";

        prefillProductFromQuery(form);

        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            clearFeedback(feedbackEl);

            const botcheck = form.querySelector('[name="botcheck"]');
            if (botcheck && botcheck.checked) return;

            const accessKey = getAccessKey(form);
            if (!accessKey) {
                console.warn("Web3Forms access key is not configured (VITE_WEB3FORMS_KEY / NEXT_PUBLIC_WEB3FORMS_KEY).");
                showFeedback(
                    feedbackEl,
                    "error",
                    'Unable to send enquiry automatically right now. Please email us directly at ' +
                    '<a href="mailto:' + FALLBACK_EMAIL + '">' + FALLBACK_EMAIL + "</a>."
                );
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "SENDING...";
            }

            try {
                const payload = buildPayload(form, accessKey);
                const response = await fetch(WEB3FORMS_ENDPOINT, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json().catch(function () {
                    return {};
                });

                if (response.ok && result.success) {
                    form.reset();
                    showFeedback(feedbackEl, "success", SUCCESS_TEXT);
                } else {
                    throw new Error(result.message || "Submission failed");
                }
            } catch (err) {
                console.error("Enquiry submission error:", err);
                showFeedback(
                    feedbackEl,
                    "error",
                    'Could not dispatch your enquiry. Please email us directly at ' +
                    '<a href="mailto:' + FALLBACK_EMAIL + '">' + FALLBACK_EMAIL + "</a>."
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = defaultBtnHtml;
                }
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll(".contact-form").forEach(bindContactForm);
    });
})();
