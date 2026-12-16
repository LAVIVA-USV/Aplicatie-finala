// ================= MODUL ARHIVĂ REZERVĂRI & APROBARE ETAJ 1/4 (LAVIVA-11, LAVIVA-12, LAVIVA-9, LAVIVA-60) =================

const archiveI18n = {
    ro: {
        nav_my_bookings: "Rezervările mele",
        modal_title: "Arhiva rezervărilor",
        modal_subtitle: "Vizualizează rezervările active, cererile pentru Etajele 1 și 4 și istoricul.",
        tab_all: "Toate",
        tab_active: "Active / Viitoare",
        tab_pending: "În așteptare",
        tab_past: "Trecute",
        tab_cancelled: "Anulate / Respinse",
        tab_prof_requests: "Cereri Etaj 1 & 4",
        status_active: "Confirmată",
        status_pending: "În așteptare (aprobare profesor)",
        status_past: "Finalizată",
        status_cancelled: "Anulată",
        status_rejected: "Respinsă de profesor",
        btn_cancel: "Anulează rezervarea",
        btn_ics: "Descarcă .ics",
        btn_approve: "Aprobă",
        btn_reject: "Respinge",
        confirm_cancel: "Sigur vrei să anulezi această rezervare? Intervalul va redeveni disponibil.",
        confirm_reject: "Sigur vrei să respingi această cerere de rezervare?",
        empty_list: "Nu există rezervări în această categorie.",
        loading: "Se încarcă rezervările...",
        err_load: "Nu s-au putut încărca rezervările.",
        err_cancel: "Eroare la anularea rezervării.",
        err_decision: "Eroare la procesarea cererii.",
        room_label: "Sala",
        requested_by: "Solicitat de"
    },
    en: {
        nav_my_bookings: "My Bookings",
        modal_title: "Bookings Archive",
        modal_subtitle: "View active bookings, Floor 1 & 4 approval requests, and past history.",
        tab_all: "All",
        tab_active: "Active / Upcoming",
        tab_pending: "Pending Approval",
        tab_past: "Past",
        tab_cancelled: "Cancelled / Rejected",
        tab_prof_requests: "Floor 1 & 4 Requests",
        status_active: "Confirmed",
        status_pending: "Pending (Professor approval)",
        status_past: "Completed",
        status_cancelled: "Cancelled",
        status_rejected: "Rejected by professor",
        btn_cancel: "Cancel booking",
        btn_ics: "Download .ics",
        btn_approve: "Approve",
        btn_reject: "Reject",
        confirm_cancel: "Are you sure you want to cancel this booking? The slot will become available again.",
        confirm_reject: "Are you sure you want to reject this booking request?",
        empty_list: "No bookings found in this category.",
        loading: "Loading bookings...",
        err_load: "Could not load bookings.",
        err_cancel: "Failed to cancel booking.",
        err_decision: "Failed to process request.",
        room_label: "Room",
        requested_by: "Requested by"
    }
};

let allUserBookings = [];
let coordinatorBookings = [];
let currentUserRole = "student";
let currentArchiveFilter = "all";

function getArchText(key) {
    const lang = (typeof currentLang !== "undefined" && currentLang === "en") ? "en" : "ro";
    return archiveI18n[lang][key] || archiveI18n.ro[key];
}

function injectArchiveStyles() {
    if (document.getElementById("archive-modal-styles")) return;
    const style = document.createElement("style");
    style.id = "archive-modal-styles";
    style.textContent = `
        .archive-overlay {
            position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
            backdrop-filter: blur(4px); z-index: 9999;
            display: none; align-items: center; justify-content: center; padding: 16px;
        }
        .archive-overlay.open { display: flex; }
        .archive-modal {
            background: #ffffff; color: #0f172a;
            width: 100%; max-width: 800px; max-height: 85vh;
            border-radius: 16px; box-shadow: 0 20px 45px rgba(0,0,0,0.25);
            display: flex; flex-direction: column; overflow: hidden;
            border: 1px solid #e2e8f0;
        }
        .archive-header {
            padding: 20px 24px; border-bottom: 1px solid #e2e8f0;
            display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
        }
        .archive-header h2 { margin: 0 0 4px 0; font-size: 1.25rem; }
        .archive-header p { margin: 0; font-size: 0.875rem; opacity: 0.75; }
        .archive-close {
            background: transparent; border: none; font-size: 1.5rem; cursor: pointer;
            color: inherit; line-height: 1; padding: 4px 8px; border-radius: 8px;
        }
        .archive-close:hover { background: rgba(148, 163, 184, 0.2); }
        .archive-tabs {
            display: flex; gap: 8px; padding: 12px 24px;
            border-bottom: 1px solid #e2e8f0; flex-wrap: wrap;
        }
        .archive-tab {
            padding: 6px 14px; border-radius: 999px; border: 1px solid #cbd5e1;
            background: transparent; color: inherit; cursor: pointer; font-size: 0.85rem; font-weight: 500;
        }
        .archive-tab.active {
            background: #2563eb; color: #ffffff; border-color: #2563eb;
        }
        .archive-tab.prof-tab {
            border-color: #d97706; color: #b45309; font-weight: 600;
        }
        .archive-tab.prof-tab.active {
            background: #d97706; color: #ffffff; border-color: #d97706;
        }
        .archive-body {
            padding: 20px 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;
        }
        .booking-item {
            border: 1px solid #e2e8f0; border-radius: 12px;
            padding: 14px 18px; display: flex; justify-content: space-between;
            align-items: center; gap: 16px; flex-wrap: wrap;
        }
        .booking-info h4 { margin: 0 0 4px 0; font-size: 1rem; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .booking-info p { margin: 0; font-size: 0.875rem; opacity: 0.8; }
        .booking-user-meta { margin-top: 4px !important; font-size: 0.82rem !important; color: #2563eb; font-weight: 500; }
        .badge-status {
            font-size: 0.75rem; padding: 2px 10px; border-radius: 999px; font-weight: 600;
        }
        .badge-active { background: #dcfce7; color: #166534; }
        .badge-pending { background: #fef3c7; color: #92400e; }
        .badge-past { background: #e2e8f0; color: #334155; }
        .badge-cancelled, .badge-rejected { background: #fee2e2; color: #991b1b; }
        .booking-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .btn-arch-ics {
            padding: 6px 12px; border-radius: 8px; border: 1px solid #2563eb;
            background: transparent; color: #2563eb; cursor: pointer; font-size: 0.82rem; font-weight: 500;
        }
        .btn-arch-ics:hover { background: rgba(37, 99, 235, 0.1); }
        .btn-arch-approve {
            padding: 6px 14px; border-radius: 8px; border: none;
            background: #16a34a; color: #ffffff; cursor: pointer; font-size: 0.82rem; font-weight: 600;
        }
        .btn-arch-approve:hover { background: #15803d; }
        .btn-arch-cancel {
            padding: 6px 12px; border-radius: 8px; border: none;
            background: #dc2626; color: #ffffff; cursor: pointer; font-size: 0.82rem; font-weight: 500;
        }
        .btn-arch-cancel:hover { background: #b91c1c; }

        body.dark-mode .archive-modal,
        body.dark .archive-modal,
        html.dark .archive-modal,
        [data-theme="dark"] .archive-modal,
        .archive-modal.is-dark {
            background: #1e293b !important;
            color: #f8fafc !important;
            border-color: #334155 !important;
        }
        .archive-modal.is-dark .archive-header,
        .archive-modal.is-dark .archive-tabs,
        .archive-modal.is-dark .booking-item {
            border-color: #334155 !important;
        }
        .archive-modal.is-dark .booking-item {
            background: #0f172a !important;
        }
        .archive-modal.is-dark .archive-tab {
            border-color: #475569 !important;
            color: #e2e8f0 !important;
        }
        .archive-modal.is-dark .archive-tab.active {
            background: #2563eb !important;
            color: #ffffff !important;
            border-color: #2563eb !important;
        }
        .archive-modal.is-dark .archive-tab.prof-tab {
            color: #fbbf24 !important;
            border-color: #f59e0b !important;
        }
        .archive-modal.is-dark .archive-tab.prof-tab.active {
            background: #d97706 !important;
            color: #ffffff !important;
        }
        .archive-modal.is-dark .btn-arch-ics {
            color: #60a5fa !important;
            border-color: #60a5fa !important;
        }
        .archive-modal.is-dark .booking-user-meta {
            color: #93c5fd !important;
        }
    `;
    document.head.appendChild(style);
}

function createArchiveModal() {
    if (document.getElementById("archive-overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "archive-overlay";
    overlay.className = "archive-overlay";
    overlay.innerHTML = `
        <div class="archive-modal" role="dialog" aria-modal="true">
            <div class="archive-header">
                <div>
                    <h2 id="arch-title"></h2>
                    <p id="arch-subtitle"></p>
                </div>
                <button type="button" class="archive-close" id="arch-close-btn">&times;</button>
            </div>
            <div class="archive-tabs" id="arch-tabs">
                <button type="button" class="archive-tab active" data-filter="all"></button>
                <button type="button" class="archive-tab" data-filter="active"></button>
                <button type="button" class="archive-tab" data-filter="pending"></button>
                <button type="button" class="archive-tab" data-filter="past"></button>
                <button type="button" class="archive-tab" data-filter="cancelled"></button>
                <button type="button" class="archive-tab prof-tab" data-filter="prof_requests" id="arch-prof-tab" style="display:none;"></button>
            </div>
            <div class="archive-body" id="arch-list"></div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeArchiveModal();
    });
    document.getElementById("arch-close-btn").addEventListener("click", closeArchiveModal);

    document.querySelectorAll("#arch-tabs .archive-tab").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#arch-tabs .archive-tab").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentArchiveFilter = btn.getAttribute("data-filter");
            renderArchiveBookings();
        });
    });
}

function updateArchiveLabels() {
    const navBtn = document.getElementById("nav-archive-link");
    if (navBtn) navBtn.textContent = getArchText("nav_my_bookings");

    const title = document.getElementById("arch-title");
    if (!title) return;
    title.textContent = getArchText("modal_title");
    document.getElementById("arch-subtitle").textContent = getArchText("modal_subtitle");

    const mapKeys = {
        all: "tab_all",
        active: "tab_active",
        pending: "tab_pending",
        past: "tab_past",
        cancelled: "tab_cancelled",
        prof_requests: "tab_prof_requests"
    };
    document.querySelectorAll("#arch-tabs .archive-tab").forEach(btn => {
        const f = btn.getAttribute("data-filter");
        if (f === "prof_requests") {
            const pendingCount = coordinatorBookings.filter(b => b.database_status === "in_asteptare" || b.status === "pending").length;
            btn.textContent = pendingCount > 0 ? `${getArchText(mapKeys[f])} (${pendingCount})` : getArchText(mapKeys[f]);
        } else {
            btn.textContent = getArchText(mapKeys[f]);
        }
    });
}

function classifyBooking(b) {
    if (b.status === "rejected" || b.database_status === "respinsa") return "rejected";
    if (b.status === "cancelled_by_user" || b.database_status === "anulata") return "cancelled";
    if (b.status === "pending" || b.database_status === "in_asteptare") return "pending";
    const end = new Date(b.end_time);
    return end < new Date() ? "past" : "active";
}

function formatBookingInterval(startIso, endIso) {
    const lang = (typeof currentLang !== "undefined" && currentLang === "en") ? "en-US" : "ro-RO";
    const s = new Date(startIso);
    const e = new Date(endIso);
    const dateStr = s.toLocaleDateString(lang, { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
    const startH = s.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", hour12: false });
    const endH = e.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", hour12: false });
    return `${dateStr} • ${startH} – ${endH}`;
}

function downloadBookingICS(b) {
    const toICSDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//USV Corp C//Rezervari Laboratoare//RO",
        "BEGIN:VEVENT",
        `UID:laviva-booking-${b.id}@usv.ro`,
        `DTSTAMP:${toICSDate(new Date().toISOString())}`,
        `DTSTART:${toICSDate(b.start_time)}`,
        `DTEND:${toICSDate(b.end_time)}`,
        `SUMMARY:Rezervare Laborator ${b.room_id} (USV Corp C)`,
        `LOCATION:Corp C - Sala ${b.room_id}, Universitatea Ștefan cel Mare Suceava`,
        "END:VEVENT",
        "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rezervare-${b.room_id}-${b.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

async function cancelUserBooking(bookingId) {
    if (!(await confirmDialog(getArchText("confirm_cancel"), {
        danger: true,
        title: getArchText("btn_cancel"),
        confirmText: getArchText("btn_cancel")
    }))) return;
    const base = typeof API_URL !== "undefined" ? API_URL : "http://127.0.0.1:8000";
    try {
        const res = await fetch(`${base}/bookings/${bookingId}/cancel`, {
            method: "POST",
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        if (!res.ok) throw new Error();
        await loadUserBookings();
        if (typeof actualizeazaCalendarEtaj === "function" && typeof etajSelectat !== "undefined") {
            await actualizeazaCalendarEtaj(etajSelectat);
        }
    } catch {
        notify.error(getArchText("err_cancel"));
    }
}

async function decideBookingRequest(bookingId, action) {
    if (action === "reject" && !(await confirmDialog(getArchText("confirm_reject"), {
        danger: true,
        title: getArchText("btn_reject"),
        confirmText: getArchText("btn_reject")
    }))) return;
    const base = typeof API_URL !== "undefined" ? API_URL : "http://127.0.0.1:8000";
    try {
        const res = await fetch(`${base}/bookings/${bookingId}/${action}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        if (!res.ok) throw new Error();
        await loadUserBookings();
        if (typeof actualizeazaCalendarEtaj === "function" && typeof etajSelectat !== "undefined") {
            await actualizeazaCalendarEtaj(etajSelectat);
        }
    } catch {
        notify.error(getArchText("err_decision"));
    }
}

function renderArchiveBookings() {
    const listEl = document.getElementById("arch-list");
    if (!listEl) return;

    const isProfTab = currentArchiveFilter === "prof_requests";
    const sourceList = isProfTab ? coordinatorBookings : allUserBookings;

    const filtered = sourceList.filter(b => {
        if (isProfTab || currentArchiveFilter === "all") return true;
        const st = classifyBooking(b);
        if (currentArchiveFilter === "cancelled") return st === "cancelled" || st === "rejected";
        return st === currentArchiveFilter;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; opacity:0.7; padding:24px 0;">${getArchText("empty_list")}</p>`;
        return;
    }

    listEl.innerHTML = "";
    filtered.forEach(b => {
        const state = classifyBooking(b);
        const badgeClass = `badge-${state}`;
        const badgeLabel = getArchText(`status_${state}`);

        const card = document.createElement("div");
        card.className = "booking-item";

        const userMetaHtml = (isProfTab && (b.user_name || b.user_email))
            ? `<p class="booking-user-meta">${getArchText("requested_by")}: ${b.user_name || ""} (${b.user_email || ""})</p>`
            : "";

        card.innerHTML = `
            <div class="booking-info">
                <h4>${getArchText("room_label")} ${b.room_id} <span class="badge-status ${badgeClass}">${badgeLabel}</span></h4>
                <p>${formatBookingInterval(b.start_time, b.end_time)}</p>
                ${userMetaHtml}
            </div>
            <div class="booking-actions"></div>
        `;

        const actions = card.querySelector(".booking-actions");

        if (isProfTab) {
            if (state === "pending") {
                const btnApprove = document.createElement("button");
                btnApprove.type = "button";
                btnApprove.className = "btn-arch-approve";
                btnApprove.textContent = getArchText("btn_approve");
                btnApprove.onclick = () => decideBookingRequest(b.id, "approve");
                actions.appendChild(btnApprove);

                const btnReject = document.createElement("button");
                btnReject.type = "button";
                btnReject.className = "btn-arch-cancel";
                btnReject.textContent = getArchText("btn_reject");
                btnReject.onclick = () => decideBookingRequest(b.id, "reject");
                actions.appendChild(btnReject);
            }
        } else {
            if (state === "active") {
                const btnIcs = document.createElement("button");
                btnIcs.type = "button";
                btnIcs.className = "btn-arch-ics";
                btnIcs.textContent = getArchText("btn_ics");
                btnIcs.onclick = () => downloadBookingICS(b);
                actions.appendChild(btnIcs);
            }
            if (state === "active" || state === "pending") {
                const btnCancel = document.createElement("button");
                btnCancel.type = "button";
                btnCancel.className = "btn-arch-cancel";
                btnCancel.textContent = getArchText("btn_cancel");
                btnCancel.onclick = () => cancelUserBooking(b.id);
                actions.appendChild(btnCancel);
            }
        }

        listEl.appendChild(card);
    });
}

async function detectUserRoleAndLoadCoordinator(base, headers) {
    try {
        const meRes = await fetch(`${base}/auth/me`, { headers });
        if (meRes.ok) {
            const me = await meRes.json();
            currentUserRole = me.rol || me.role || "student";
        }
    } catch {}

    const profTab = document.getElementById("arch-prof-tab");
    if (currentUserRole === "profesor") {
        if (profTab) profTab.style.display = "inline-block";
        try {
            const coordRes = await fetch(`${base}/coordinator/bookings`, { headers });
            coordinatorBookings = coordRes.ok ? await coordRes.json() : [];
        } catch {
            coordinatorBookings = [];
        }
    } else {
        if (profTab) profTab.style.display = "none";
        coordinatorBookings = [];
    }
}

async function loadUserBookings() {
    const listEl = document.getElementById("arch-list");
    if (listEl) listEl.innerHTML = `<p style="text-align:center; padding:20px;">${getArchText("loading")}</p>`;

    const base = typeof API_URL !== "undefined" ? API_URL : "http://127.0.0.1:8000";
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    try {
        const res = await fetch(`${base}/bookings/me`, { headers });
        if (!res.ok) throw new Error();
        allUserBookings = await res.json();
        await detectUserRoleAndLoadCoordinator(base, headers);
        updateArchiveLabels();
        renderArchiveBookings();
    } catch {
        if (listEl) listEl.innerHTML = `<p style="text-align:center; color:#dc2626;">${getArchText("err_load")}</p>`;
    }
}

function syncArchiveTheme() {
    const modal = document.querySelector(".archive-modal");
    if (!modal) return;
    const bg = getComputedStyle(document.body).backgroundColor;
    const rgb = bg.match(/\d+/g);
    let isDark = document.body.classList.contains("dark-mode") ||
                 document.body.classList.contains("dark") ||
                 document.documentElement.classList.contains("dark") ||
                 document.documentElement.getAttribute("data-theme") === "dark";
    if (rgb && rgb.length >= 3) {
        const brightness = (Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000;
        if (brightness < 128) isDark = true;
    }
    modal.classList.toggle("is-dark", isDark);
}

async function openArchiveModal() {
    syncArchiveTheme();
    updateArchiveLabels();
    document.getElementById("archive-overlay").classList.add("open");
    await loadUserBookings();
}

function closeArchiveModal() {
    const overlay = document.getElementById("archive-overlay");
    if (overlay) overlay.classList.remove("open");
}

document.addEventListener("DOMContentLoaded", () => {
    injectArchiveStyles();
    createArchiveModal();
    updateArchiveLabels();

    const navLink = document.getElementById("nav-archive-link");
    if (navLink) {
        navLink.addEventListener("click", (e) => {
            e.preventDefault();
            openArchiveModal();
        });
    }

    const langRO = document.getElementById("lang-ro");
    const langEN = document.getElementById("lang-en");
    if (langRO) langRO.addEventListener("click", () => setTimeout(() => { updateArchiveLabels(); renderArchiveBookings(); }, 0));
    if (langEN) langEN.addEventListener("click", () => setTimeout(() => { updateArchiveLabels(); renderArchiveBookings(); }, 0));
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) themeBtn.addEventListener("click", () => setTimeout(syncArchiveTheme, 0));
});

// --- LAVIVA-56: Export Orar Rezervari in Excel (CSV UTF-8) si PDF ---
function getArchiveDialogRoot() {
    const heading = Array.from(document.querySelectorAll('h1, h2, h3')).find(
        el => el.textContent && el.textContent.trim().includes('Arhiva rezervărilor')
    );
    if (!heading) return null;

    // Urcam pe parinti pana gasim containerul care contine atat titlul, cat si lista cu sali
    let cur = heading.parentElement;
    while (cur && cur !== document.body) {
        if (/Sala\s+[A-Za-z0-9]+/i.test(cur.textContent) || cur.querySelectorAll('button').length >= 6) {
            return cur;
        }
        cur = cur.parentElement;
    }
    return heading.parentElement;
}

function getArchiveItemsData() {
    const root = getArchiveDialogRoot() || document.body;
    const rawCards = Array.from(root.querySelectorAll('div')).filter(
        el => /Sala\s+[A-Za-z0-9]+/i.test(el.textContent)
           && /\d{2}:\d{2}/.test(el.textContent)
           && el.innerText.trim().length < 260
    );
    const leafCards = rawCards.filter(el => !rawCards.some(other => other !== el && el.contains(other)));

    const seen = new Set();
    const results = [];
    leafCards.forEach(card => {
        const lines = card.innerText.split('\n').map(s => s.trim()).filter(Boolean);
        const firstLine = lines[0] || '';
        const roomMatch = firstLine.match(/(Sala\s+[A-Za-z0-9]+)/i);
        const sala = roomMatch ? roomMatch[1] : firstLine;
        const status = firstLine.replace(sala, '').trim() || (lines[1] || '-');
        const interval = lines.find(l => /\d{2}:\d{2}/.test(l)) || lines[lines.length - 1] || '-';
        const key = `${sala}|${status}|${interval}`;
        if (!seen.has(key)) {
            seen.add(key);
            results.push({ sala, status, interval });
        }
    });
    return results;
}

function injectScheduleExportButtons() {
    if (document.getElementById('arch-export-bar')) return;

    const root = getArchiveDialogRoot();
    if (!root) return;

    const allTab = Array.from(root.querySelectorAll('button')).find(b => b.textContent.trim() === 'Toate');
    if (!allTab) return;

    // Urcam la randul care contine toate tab-urile (Toate, Active/Viitoare etc.)
    const tabsRow = allTab.parentElement;
    if (!tabsRow || !tabsRow.parentElement) return;

    const bar = document.createElement('div');
    bar.id = 'arch-export-bar';
    bar.style.cssText = 'display:flex; flex-wrap:wrap; gap:10px; justify-content:center; align-items:center; width:100%; padding: 10px 60px 6px 0;';
    bar.innerHTML = `
        <button type="button" id="arch-export-excel" style="padding:7px 13px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; color:#0f172a; font-weight:600; font-size:13px; cursor:pointer;">📊 Export orar Excel</button>
        <button type="button" id="arch-export-pdf" style="padding:7px 13px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; color:#0f172a; font-weight:600; font-size:13px; cursor:pointer;">📄 Export orar PDF</button>
    `;

    // Le inseram IN INTERIORUL modalului, imediat sub randul de tab-uri (sub "In asteptare" / "Trecute")
    tabsRow.insertAdjacentElement('afterend', bar);

    document.getElementById('arch-export-excel')?.addEventListener('click', () => {
        const items = getArchiveItemsData();
        const rows = [
            ['ORAR REZERVARI LABORATOARE - CORP C (USV SUCEAVA)'],
            ['Data generare', new Date().toLocaleString('ro-RO')],
            [],
            ['Nr.', 'Sala', 'Status', 'Interval orar']
        ];

        if (items.length === 0) {
            rows.push(['-', '-', '-', 'Nu exista rezervari afisate']);
        } else {
            items.forEach((it, idx) => rows.push([idx + 1, it.sala, it.status, it.interval]));
        }

        const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Orar_Rezervari_CorpC_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    document.getElementById('arch-export-pdf')?.addEventListener('click', () => {
        const items = getArchiveItemsData();
        let sheet = document.getElementById('print-archive-sheet');
        if (!sheet) {
            sheet = document.createElement('div');
            sheet.id = 'print-archive-sheet';
            document.body.appendChild(sheet);
        }

        const rowsHtml = items.length
            ? items.map((it, i) => `
                <tr>
                    <td style="padding:8px 10px;border:1px solid #cbd5e1;">${i + 1}</td>
                    <td style="padding:8px 10px;border:1px solid #cbd5e1;font-weight:700;">${it.sala}</td>
                    <td style="padding:8px 10px;border:1px solid #cbd5e1;">${it.status}</td>
                    <td style="padding:8px 10px;border:1px solid #cbd5e1;">${it.interval}</td>
                </tr>`).join('')
            : '<tr><td colspan="4" style="padding:10px;border:1px solid #cbd5e1;">Nu există rezervări afișate.</td></tr>';

        sheet.innerHTML = `
            <div style="font-family:system-ui,sans-serif;color:#0f172a;padding:20px;">
                <div style="font-size:11px;font-weight:700;color:#2563eb;text-transform:uppercase;">UNIVERSITATEA „ȘTEFAN CEL MARE” DIN SUCEAVA · CORP C</div>
                <h1 style="margin:4px 0 6px;font-size:22px;">Orar și arhivă rezervări laboratoare</h1>
                <p style="margin:0 0 16px;font-size:12px;color:#475569;">Generat la: ${new Date().toLocaleString('ro-RO')} · Total înregistrări: ${items.length}</p>
                <table style="width:100%;border-collapse:collapse;font-size:13px;">
                    <thead>
                        <tr style="background:#f1f5f9;text-align:left;">
                            <th style="padding:8px 10px;border:1px solid #cbd5e1;width:50px;">Nr.</th>
                            <th style="padding:8px 10px;border:1px solid #cbd5e1;">Sală</th>
                            <th style="padding:8px 10px;border:1px solid #cbd5e1;">Status</th>
                            <th style="padding:8px 10px;border:1px solid #cbd5e1;">Interval orar</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
        `;

        document.body.classList.add('printing-archive');
        window.print();
        setTimeout(() => document.body.classList.remove('printing-archive'), 500);
    });
}

setInterval(injectScheduleExportButtons, 500);
