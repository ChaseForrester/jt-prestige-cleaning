(function () {
    var MAIL = "jtprestige@outlook.com";

    var header = document.querySelector(".site-header");
    if (header && document.body.classList.contains("home")) {
        var stick = function () {
            header.classList.toggle("is-stuck", window.scrollY > 24);
        };
        stick();
        window.addEventListener("scroll", stick, { passive: true });
    }

    var video = document.querySelector(".hero-video");
    if (video) {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
            video.removeAttribute("autoplay");
            video.pause();
            video.preload = "none";
            video.querySelectorAll("source").forEach(function (source) {
                source.remove();
            });
            video.removeAttribute("src");
        } else {
            var play = video.play();
            if (play && play.catch) play.catch(function () { });
        }
    }

    var sheet = document.querySelector("#dock-services");
    var sheetBtn = document.querySelector("[aria-controls='dock-services']");
    var backdrop = document.querySelector("#dock-backdrop");

    function closeSheet() {
        if (!sheet || !sheetBtn) return;
        sheet.hidden = true;
        if (backdrop) backdrop.hidden = true;
        sheetBtn.setAttribute("aria-expanded", "false");
        document.body.classList.remove("sheet-open");
    }

    function openSheet() {
        if (!sheet || !sheetBtn) return;
        sheet.hidden = false;
        if (backdrop) backdrop.hidden = false;
        sheetBtn.setAttribute("aria-expanded", "true");
        document.body.classList.add("sheet-open");
    }

    if (sheet && sheetBtn) {
        sheetBtn.addEventListener("click", function () {
            if (sheet.hidden) openSheet();
            else closeSheet();
        });
        if (backdrop) backdrop.addEventListener("click", closeSheet);
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") closeSheet();
        });
        window.addEventListener("resize", function () {
            if (window.matchMedia("(min-width: 821px)").matches) closeSheet();
        });
    }

    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (!page || page.slice(-5) !== ".html") page = "index.html";
    var dockKey = {
        "index.html": "home",
        "areas.html": "areas",
        "faq.html": "faq",
        "contact.html": "quote",
        "house-cleaning.html": "services",
        "deep-cleaning.html": "services",
        "bond-cleaning.html": "services",
        "airbnb-cleaning.html": "services",
        "commercial-cleaning.html": "services"
    }[page] || "";

    document.querySelectorAll("[data-dock]").forEach(function (el) {
        if (el.getAttribute("data-dock") === dockKey) el.setAttribute("aria-current", "page");
    });
    document.querySelectorAll(".dock-sheet a").forEach(function (el) {
        var raw = el.getAttribute("href") || "";
        if (raw.indexOf("#") !== -1) return;
        var href = raw.split("/").pop();
        if (href === page) el.setAttribute("aria-current", "page");
    });

    function normalize(value) {
        var out = String(value || "");
        for (var i = 0; i < 2; i += 1) {
            try {
                var next = decodeURIComponent(out.replace(/\+/g, " "));
                if (next === out) break;
                out = next;
            } catch (error) {
                break;
            }
        }
        return out;
    }

    function validEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    }

    function compose(base, params) {
        var query = Object.keys(params).map(function (key) {
            return encodeURIComponent(key) + "=" + encodeURIComponent(params[key]);
        }).join("&");
        return base + (base.indexOf("?") === -1 ? "?" : "&") + query;
    }

    document.querySelectorAll(".quote-form").forEach(function (form) {
        var params = new URLSearchParams(window.location.search);
        var preset = params.get("service");
        var select = form.querySelector("[name=service]");
        if (preset && select) {
            var wanted = normalize(preset);
            Array.prototype.forEach.call(select.options, function (opt) {
                if (opt.value === preset || opt.value === wanted) opt.selected = true;
            });
        }

        var note = form.querySelector(".error");
        var ready = form.querySelector(".mail-ready");
        var preview = form.querySelector(".mail-preview");
        var appLink = form.querySelector("[data-mail='app']");
        var gmailLink = form.querySelector("[data-mail='gmail']");
        var outlookLink = form.querySelector("[data-mail='outlook']");
        var copyBtn = form.querySelector("[data-mail='copy']");

        function mark(name, bad) {
            var field = form.querySelector("[name='" + name + "']");
            if (!field) return;
            if (bad) field.setAttribute("aria-invalid", "true");
            else field.removeAttribute("aria-invalid");
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var data = new FormData(form);
            var name = String(data.get("name") || "").trim();
            var email = String(data.get("email") || "").trim();
            var phone = String(data.get("phone") || "").trim();
            var suburb = String(data.get("suburb") || "").trim();
            var service = String(data.get("service") || "").trim();
            var property = String(data.get("property") || "").trim();
            var when = String(data.get("when") || "").trim();
            var message = String(data.get("message") || "").trim();
            if (message.length > 4000) message = message.slice(0, 4000);

            var emailBad = !validEmail(email);
            mark("name", !name);
            mark("email", emailBad);
            mark("suburb", !suburb);
            mark("service", !service);
            mark("message", message.length < 10);

            if (!name || emailBad || !suburb || !service || message.length < 10) {
                note.classList.remove("is-ok");
                note.classList.add("is-error");
                note.textContent = "Add your name, a real email, the suburb, the service, and a short note about the property.";
                if (ready) ready.hidden = true;
                var firstBad = form.querySelector("[aria-invalid='true']");
                if (firstBad) firstBad.focus();
                return;
            }

            var lines = [
                "Name: " + name,
                "Email: " + email
            ];
            if (form.querySelector("[name='phone']")) lines.push("Phone: " + (phone || "Not provided"));
            lines.push("Suburb: " + suburb);
            lines.push("Service: " + service);
            if (form.querySelector("[name='property']")) lines.push("Property: " + (property || "Not specified"));
            if (form.querySelector("[name='when']")) lines.push("Preferred date: " + (when || "Flexible"));
            lines.push("");
            lines.push(message);
            var body = lines.join("\n");
            var subject = "Quote request — " + service + " in " + suburb;
            var shortBody = message.length > 500
                ? body.slice(0, 500) + "\n\n[The note was shortened to fit the mail link. Use Copy message for the full text.]"
                : body;

            var mailto = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(shortBody);
            var gmail = compose("https://mail.google.com/mail/?view=cm&fs=1", {
                to: MAIL,
                su: subject,
                body: shortBody
            });
            var outlook = compose("https://outlook.live.com/mail/0/deeplink/compose", {
                to: MAIL,
                subject: subject,
                body: shortBody
            });

            if (appLink) appLink.href = mailto;
            if (gmailLink) gmailLink.href = gmail;
            if (outlookLink) outlookLink.href = outlook;
            if (preview) preview.value = "To: " + MAIL + "\nSubject: " + subject + "\n\n" + body;

            note.classList.remove("is-error");
            note.classList.add("is-ok");
            note.textContent = "Ready to send to " + MAIL + ".";
            if (ready) ready.hidden = false;
            var launcher = document.createElement("a");
            launcher.href = mailto;
            document.body.appendChild(launcher);
            launcher.click();
            launcher.remove();
            if (ready) ready.scrollIntoView({ block: "nearest" });
        });

        if (copyBtn) {
            copyBtn.addEventListener("click", function () {
                var text = preview ? preview.value : "";
                var finish = function (ok) {
                    copyBtn.textContent = ok ? "Copied" : "Select the message below";
                    window.setTimeout(function () {
                        copyBtn.textContent = "Copy message";
                    }, 1800);
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function () {
                        finish(true);
                    }, function () {
                        if (preview) {
                            preview.focus();
                            preview.select();
                        }
                        finish(false);
                    });
                    return;
                }
                if (preview) {
                    preview.focus();
                    preview.select();
                    try {
                        finish(document.execCommand("copy"));
                    } catch (error) {
                        finish(false);
                    }
                }
            });
        }
    });
})();
