(function () {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector("#site-nav");
    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.textContent = open ? "Close" : "Menu";
        });
        nav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                nav.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
                toggle.textContent = "Menu";
            });
        });
    }

    var form = document.querySelector("#quote-form");
    if (!form) return;

    var params = new URLSearchParams(window.location.search);
    var preset = params.get("service");
    if (preset) {
        var select = form.querySelector("[name=service]");
        Array.prototype.forEach.call(select.options, function (opt) {
            if (opt.value === preset) opt.selected = true;
        });
    }

    var note = form.querySelector(".error");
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

        if (!name || !email || email.indexOf("@") === -1 || !suburb || !service || message.length < 10) {
            note.textContent = "Add your name, a real email, the suburb, the service, and a short note about the property.";
            return;
        }

        var body = [
            "Name: " + name,
            "Email: " + email,
            "Phone: " + (phone || "Not provided"),
            "Suburb: " + suburb,
            "Service: " + service,
            "Property: " + (property || "Not specified"),
            "Preferred date: " + (when || "Flexible"),
            "",
            message
        ].join("\n");

        var href = "mailto:jtprestige@outlook.com?subject=" +
            encodeURIComponent("Quote request — " + service + " in " + suburb) +
            "&body=" + encodeURIComponent(body);

        note.textContent = "Your email app should open with this message addressed to jtprestige@outlook.com. Send it from there. If nothing opens, email that address directly.";
        window.location.href = href;
    });
})();
