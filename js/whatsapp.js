(function () {
    "use strict";

    // Centralized WhatsApp Business configuration
    var WHATSAPP_CONFIG = {
        phone: "971507891478",
        displayNumber: "+971 50 789 1478",
        baseUrl: "https://wa.me/971507891478",
        defaultMessage:
            "Hello! I visited your website and would like to make an enquiry. Could you please provide me with more information about your products and services?"
    };

    var WHATSAPP_ICON_SVG =
        '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">' +
        '<path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.592 4.46 1.716 6.4L3.1 28.8l6.584-1.724A12.74 12.74 0 0 0 16.004 28.8c7.06 0 12.8-5.74 12.8-12.8s-5.74-12.8-12.8-12.8zm0 23.436a10.6 10.6 0 0 1-5.408-1.48l-.388-.23-3.908 1.024 1.044-3.808-.252-.4a10.59 10.59 0 0 1-1.628-5.642c0-5.864 4.772-10.636 10.64-10.636 5.864 0 10.636 4.772 10.636 10.636 0 5.868-4.772 10.636-10.636 10.636zm5.836-7.968c-.32-.16-1.892-.932-2.184-1.04-.292-.108-.504-.16-.716.16-.212.32-.82 1.04-1.008 1.252-.184.212-.372.24-.692.08-.32-.16-1.352-.496-2.572-1.584-.952-.848-1.592-1.896-1.78-2.216-.184-.32-.02-.492.14-.652.144-.144.32-.372.48-.56.16-.184.212-.32.32-.532.104-.212.052-.4-.028-.56-.08-.16-.716-1.728-.984-2.364-.26-.624-.52-.54-.716-.548-.184-.012-.396-.012-.608-.012-.212 0-.556.08-.848.4-.292.32-1.116 1.088-1.116 2.656s1.14 3.08 1.3 3.292c.16.212 2.244 3.428 5.436 4.804.76.328 1.352.524 1.816.672.764.244 1.46.208 2.008.128.612-.092 1.892-.772 2.156-1.52.268-.744.268-1.384.188-1.52-.08-.132-.292-.212-.612-.372z"/>' +
        "</svg>";

    function buildWhatsAppUrl(message) {
        var text = (message && message.trim()) ? message.trim() : WHATSAPP_CONFIG.defaultMessage;
        return WHATSAPP_CONFIG.baseUrl + "?text=" + encodeURIComponent(text);
    }

    function openWhatsApp(message) {
        var url = buildWhatsAppUrl(message);
        window.open(url, "_blank", "noopener,noreferrer");
    }

    function getBrandName() {
        var h1 = document.querySelector(".brand-hero-name");
        return h1 ? h1.textContent.trim() : "";
    }

    function createFloatingButton() {
        if (document.querySelector(".wa-float")) return;

        var link = document.createElement("a");
        link.className = "wa-float";
        link.href = buildWhatsAppUrl(WHATSAPP_CONFIG.defaultMessage);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", "Chat with us on WhatsApp (" + WHATSAPP_CONFIG.displayNumber + ")");

        link.innerHTML =
            '<span class="wa-float__tooltip" role="tooltip">Chat with us</span>' +
            '<span class="wa-float__icon">' + WHATSAPP_ICON_SVG + "</span>";

        document.body.appendChild(link);
    }

    function wireDeclarativeLinks() {
        document.querySelectorAll("[data-wa-link]").forEach(function (el) {
            var customMsg = el.getAttribute("data-wa-message");
            var product = el.getAttribute("data-wa-product");
            var message = customMsg || (product
                ? 'Hello! I visited your website and would like to enquire about "' + product + '". Could you please share pricing and availability?'
                : WHATSAPP_CONFIG.defaultMessage);
            el.setAttribute("href", buildWhatsAppUrl(message));
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener noreferrer");
        });
    }

    function wireContactFormWhatsApp() {
        document.querySelectorAll(".contact-form").forEach(function (form) {
            var waBtn = form.querySelector("[data-wa-form-btn]");
            if (!waBtn) return;

            waBtn.addEventListener("click", function () {
                var name = (form.querySelector('[name="name"]') || {}).value || "";
                var phone = (form.querySelector('[name="phone"]') || {}).value || "";
                var product = (form.querySelector('[name="product"], [name="brand"]') || {}).value || "";
                var details = (form.querySelector('[name="message"]') || {}).value || "";

                name = name.trim();
                phone = phone.trim();
                product = product.trim();
                details = details.trim();

                var message;
                if (name || phone || product || details) {
                    var lines = ["Hello! I visited your website and would like to make an enquiry."];
                    if (product) lines.push("Product / Brand: " + product);
                    if (name) lines.push("Name / Organization: " + name);
                    if (phone) lines.push("Phone: " + phone);
                    if (details) lines.push("Requirements: " + details);
                    message = lines.join("\n");
                } else {
                    message = WHATSAPP_CONFIG.defaultMessage;
                }

                openWhatsApp(message);
            });
        });
    }

    function wireBrandCtaBand() {
        var brandName = getBrandName();
        if (!brandName) return;

        var ctaInner = document.querySelector(".cta-band-inner");
        if (!ctaInner || ctaInner.querySelector(".btn-whatsapp")) return;

        var existingBtn = ctaInner.querySelector("a.btn-green, a.btn-primary");
        if (!existingBtn) return;

        var actionsWrap = document.createElement("div");
        actionsWrap.className = "cta-band-actions";
        existingBtn.parentNode.insertBefore(actionsWrap, existingBtn);
        actionsWrap.appendChild(existingBtn);

        var waCta = document.createElement("a");
        waCta.className = "btn-whatsapp";
        waCta.href = buildWhatsAppUrl(
            "Hello! I visited your website and would like to get a quote for " +
            brandName +
            " products. Could you please share pricing and availability?"
        );
        waCta.target = "_blank";
        waCta.rel = "noopener noreferrer";
        waCta.innerHTML = '<span class="wa-btn-icon">' + WHATSAPP_ICON_SVG + "</span><span>Quote on WhatsApp</span>";
        actionsWrap.appendChild(waCta);
    }

    function wireProductCards() {
        var brandName = getBrandName();
        document.querySelectorAll(".product-card").forEach(function (card) {
            var body = card.querySelector(".product-card-body");
            var nameEl = card.querySelector(".product-card-name");
            var tagEl = card.querySelector(".product-card-tag");
            if (!body || !nameEl || body.querySelector(".product-card-wa")) return;

            var productName = nameEl.textContent.trim();
            var label = brandName ? productName + " (" + brandName + ")" : productName;
            var msg =
                'Hello! I visited your website and would like to enquire about "' +
                label +
                '". Could you please provide pricing and availability?';

            var waLink = document.createElement("a");
            waLink.className = "product-card-wa";
            waLink.href = buildWhatsAppUrl(msg);
            waLink.target = "_blank";
            waLink.rel = "noopener noreferrer";
            waLink.setAttribute("aria-label", "Enquire about " + productName + " on WhatsApp");
            waLink.innerHTML = '<span class="wa-inline-icon">' + WHATSAPP_ICON_SVG + "</span><span>Enquire</span>";

            if (tagEl) {
                var footer = document.createElement("div");
                footer.className = "product-card-footer";
                tagEl.parentNode.insertBefore(footer, tagEl);
                footer.appendChild(tagEl);
                footer.appendChild(waLink);
            } else {
                body.appendChild(waLink);
            }
        });
    }

    window.HybridWhatsApp = {
        config: WHATSAPP_CONFIG,
        buildUrl: buildWhatsAppUrl,
        open: openWhatsApp
    };

    document.addEventListener("DOMContentLoaded", function () {
        createFloatingButton();
        wireDeclarativeLinks();
        wireContactFormWhatsApp();
        wireBrandCtaBand();
        wireProductCards();
    });
})();
