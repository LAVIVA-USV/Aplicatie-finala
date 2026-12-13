/**
 * ui.js — mesaje și confirmări afișate în centrul ecranului.
 *
 * Folosire (disponibil pe toate paginile, global):
 *   notify("Text", { type: "error" | "success" | "warning" | "info", title: "Titlu opțional" })
 *   notify.error("Text")  notify.success("Text")  notify.warning("Text")  notify.info("Text")
 *   const ok = await confirmDialog("Ești sigur?", { danger: true })
 *
 * Mesajele de succes se închid singure după câteva secunde; erorile rămân
 * până când utilizatorul apasă butonul, Esc sau în afara ferestrei.
 */
(function () {
    "use strict";

    const TEXT = {
        ro: { error: "A apărut o problemă", success: "Totul a mers bine", warning: "Atenție", info: "Informație", ok: "Am înțeles", cancel: "Renunță", confirm: "Confirmă", confirmTitle: "Confirmare" },
        en: { error: "Something went wrong", success: "All done", warning: "Attention", info: "Information", ok: "Got it", cancel: "Cancel", confirm: "Confirm", confirmTitle: "Please confirm" }
    };
    const ICONS = {
        error: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5"/></svg>',
        warning: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4.5M12 17.5v.5"/></svg>',
        success: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>',
        info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7.5v.5"/></svg>'
    };

    const lang = () => {
        try { if (typeof currentLang !== "undefined") return currentLang === "en" ? "en" : "ro"; } catch (e) { /* ignorat */ }
        try { return localStorage.getItem("preferredLang") === "en" ? "en" : "ro"; } catch (e) { return "ro"; }
    };
    const t = key => TEXT[lang()][key];

    let active = null;      // dialogul afișat acum
    const queue = [];       // dialoguri în așteptare

    function build(opts) {
        const type = ICONS[opts.type] ? opts.type : "info";
        const overlay = document.createElement("div");
        overlay.className = "ui-overlay";

        const box = document.createElement("div");
        box.className = "ui-dialog ui-" + type;
        box.setAttribute("role", opts.confirm ? "alertdialog" : (type === "error" ? "alert" : "dialog"));
        box.setAttribute("aria-modal", "true");

        const icon = document.createElement("div");
        icon.className = "ui-icon";
        icon.innerHTML = ICONS[type];

        const title = document.createElement("h2");
        title.className = "ui-title";
        title.id = "ui-title-" + Date.now();
        title.textContent = opts.title || (opts.confirm ? t("confirmTitle") : t(type));
        box.setAttribute("aria-labelledby", title.id);

        const msg = document.createElement("p");
        msg.className = "ui-message";
        msg.textContent = opts.message;   // textContent: fără risc de injectare HTML

        const actions = document.createElement("div");
        actions.className = "ui-actions";

        box.append(icon, title, msg, actions);
        overlay.appendChild(box);
        return { overlay, box, actions, type };
    }

    function show(opts) {
        return new Promise(resolve => {
            queue.push({ opts, resolve });
            if (!active) next();
        });
    }

    function next() {
        const item = queue.shift();
        if (!item) { active = null; return; }
        const { opts, resolve } = item;
        const { overlay, box, actions, type } = build(opts);
        const previousFocus = document.activeElement;
        let timer = null;
        let finished = false;

        function close(result) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            document.removeEventListener("keydown", onKey, true);
            overlay.classList.remove("ui-open");
            setTimeout(() => {
                overlay.remove();
                if (previousFocus && previousFocus.focus && document.contains(previousFocus)) {
                    try { previousFocus.focus({ preventScroll: true }); } catch (e) { /* ignorat */ }
                }
                resolve(result);
                next();
            }, 160);
        }

        function onKey(e) {
            if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(false); }
            else if (e.key === "Tab") {                       // blochează focusul în dialog
                const f = box.querySelectorAll("button");
                if (!f.length) return;
                const first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        }

        let primary;
        if (opts.confirm) {
            const cancel = document.createElement("button");
            cancel.type = "button";
            cancel.className = "ui-btn ui-btn-ghost";
            cancel.textContent = opts.cancelText || t("cancel");
            cancel.addEventListener("click", () => close(false));
            primary = document.createElement("button");
            primary.type = "button";
            primary.className = "ui-btn " + (opts.danger ? "ui-btn-danger" : "ui-btn-primary");
            primary.textContent = opts.confirmText || t("confirm");
            primary.addEventListener("click", () => close(true));
            actions.append(cancel, primary);
        } else {
            primary = document.createElement("button");
            primary.type = "button";
            primary.className = "ui-btn ui-btn-primary";
            primary.textContent = opts.okText || t("ok");
            primary.addEventListener("click", () => close(true));
            actions.appendChild(primary);
        }

        overlay.addEventListener("mousedown", e => { if (e.target === overlay) close(false); });
        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(overlay);
        active = overlay;
        requestAnimationFrame(() => { overlay.classList.add("ui-open"); primary.focus({ preventScroll: true }); });

        const auto = opts.autoClose === undefined ? (type === "success" ? 4500 : 0) : opts.autoClose;
        if (auto) {
            box.style.setProperty("--ui-auto", auto + "ms");
            box.classList.add("ui-timed");
            timer = setTimeout(() => close(true), auto);
        }
    }

    function notify(message, opts) {
        opts = Object.assign({ type: "info" }, opts || {});
        opts.message = String(message == null ? "" : message);
        return show(opts);
    }
    ["error", "success", "warning", "info"].forEach(type => {
        notify[type] = (message, opts) => notify(message, Object.assign({}, opts, { type }));
    });

    function confirmDialog(message, opts) {
        return show(Object.assign({ type: "warning" }, opts || {}, { message: String(message), confirm: true }));
    }

    window.notify = notify;
    window.confirmDialog = confirmDialog;
})();

// Scoate marcajul roșu de pe un câmp imediat ce utilizatorul îl modifică.
document.addEventListener("input", e => { if (e.target && e.target.removeAttribute) e.target.removeAttribute("aria-invalid"); });
document.addEventListener("change", e => { if (e.target && e.target.removeAttribute) e.target.removeAttribute("aria-invalid"); });