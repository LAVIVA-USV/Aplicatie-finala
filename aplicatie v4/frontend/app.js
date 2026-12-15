/**
 * @fileoverview Aplicația frontend pentru rezervarea laboratoarelor din Corp C, USV.
 * Conectează interfața interactivă cu backend-ul FastAPI.
 */

// Adresa de bază a serverului backend FastAPI
const API_URL = window.location.origin;

// Dicționar complet de traduceri RO / EN
const translations = {
    ro: {
        btn_book: "Rezervă sala",
        booking_missing: "Selectează data și intervalul orar înainte de rezervare.",
        booking_past: "Alege un interval care începe în viitor.",
        booking_pending: "Se salvează rezervarea…",
        booking_failed: "Rezervarea nu a putut fi salvată.",
        booking_connection: "Conexiunea s-a întrerupt. Rezervarea nu a putut fi verificată. Încearcă din nou același interval pentru a verifica dacă a fost salvată.",
        booking_confirmed: "Rezervare confirmată",
        booking_awaiting: "Cerere trimisă — în așteptarea aprobării unui profesor",
        booking_error_SLOT_TAKEN: "Sala este ocupată sau în mentenanță în intervalul ales. Alege alt interval.",
        booking_error_USER_OVERLAP: "Ai deja o rezervare în acest interval.",
        booking_error_IN_THE_PAST: "Alege un interval care începe în viitor.",
        booking_error_FORBIDDEN: "Contul tău nu are permisiunea necesară.",
        booking_error_INVALID_STATE: "Sala nu mai poate fi rezervată.",
        booking_error_NOT_FOUND: "Sala nu mai există în baza de date.",
        booking_error_TOO_MANY_ATTEMPTS: "Prea multe încercări. Încearcă din nou mai târziu.",
        nav_title: "Rezervări laboratoare",
        nav_labs: "Laboratoare",
        nav_avail: "Disponibilitate",
        nav_my_res: "Rezervările mele",
        btn_logout: "Deconectare",
        auth_error_required: "Introdu adresa de email și parola.",
        auth_error_email: "Introdu o adresă de email validă.",
        auth_error_credentials: "Adresa de e-mail sau parola este incorectă.",
        auth_error_role: "Rolul selectat nu corespunde acestui cont. Alege rolul corect și încearcă din nou.",
        auth_error_unavailable: "Autentificarea nu este disponibilă momentan. Încearcă din nou.",
        search_missing: "Te rugăm să selectezi data și intervalul orar.",
        auth_failed_title: "Autentificare eșuată",
        hero_badge: "SPAȚIU PENTRU IDEILE TALE",
        hero_title: "Laboratorul potrivit.<br>La ora potrivită.",
        hero_desc: "Găsește și rezervă săli pentru laborator sau cercetare în Corp C. Verifică dotările, alege intervalul și continuă cu contul USV.",
        link_search: "Caută o sală ↓",
        link_explore: "Explorează etajele ↗",
        map_header: "C / RESURSE ACADEMICE",
        map_title: "SCHEMĂ ORIENTATIVĂ",
        map_footer: "ETAJE 1–4 / CORP C",
        filter_title: "De ce spațiu ai nevoie?",
        filter_demo: "CONFIGURARE FILTRE",
        label_date: "Data",
        label_time: "Interval orar",
        label_seats: "Număr de locuri",
        label_eq: "Echipamente",
        option_time: "Alege intervalul...",
        option_seats: "Alege locurile...",
        option_eq: "Alege dotările...",
        eq_calc: "Calculatoare",
        eq_research: "Stații cercetare",
        eq_print: "Osciloscoape / Imprimante",
        btn_search_action: "Caută o sală 🔍",
        tag_floors: "Toate etajele ⌄",
        tag_research: "+ Stații de cercetare",
        tag_equip: "+ Osciloscoape / imprimante",
        check_disp: "Doar săli disponibile",
        sec_code: "01 / ORIENTARE ȘI DISPONIBILITATE",
        sec_title: "Vezi spațiul. Alege intervalul.",
        sec_desc: "Un orar pe ore și o hartă pe etaje, obținute pentru data selectată.",
        legend_green: "Disponibil",
        legend_blue: "Ocupat",
        legend_yellow: "Mentenanță",
        legend_gray: "Indisponibil",
        sched_title: "Rezultate pentru data selectată",
        sched_sub: "2026 / REZULTATE FILTRATE",
        tab_day: "Zi",
        tab_week: "Săptămână",
        col_room: "SALĂ",
        dept_info: "Informatică",
        dept_sys: "Sisteme",
        dept_elec: "Electronică",
        cards_title: "Dotări clare. Alegeri simple.",
        cards_desc: "Comparație detaliată a sălilor potrivite pentru proiectul sau practica ta.",
        btn_choose: "Alege acest laborator",
        btn_details: "Vezi detalii orar ↗",
        stat_pc: "PC-uri",
        stat_mon: "Monitoare",
        stat_srv: "Servere",
        stat_kit: "Kit-uri",
        stat_osc: "Osciloscoape",
        stat_comp: "Componente",
        stat_print: "Imprimante",
        stat_scan: "3D Scannere",
        stat_iot: "Kit-uri IoT",
        stat_gpu: "Stații grafice",
        stat_tab: "Tablete",
        stat_proj: "Proiectoare",
        auth_box_title: "Contul tău, accesul potrivit.",
        auth_box_desc: "În funcție de rolul tău în universitate, sistemul îți oferă permisiuni specifice pentru rezervare:",
        role_prof_title: "Profesor:",
        role_prof_desc: "Aprobare directă și acces prioritar la resurse extinse.",
        role_doc_title: "Doctorand și cercetător:",
        role_doc_desc: "Acces la echipamente avansate și sloturi de noapte.",
        role_stud_title: "Student:",
        role_stud_desc: "Rezervări rapide în intervale stabilite de departament.",
        auth_form_title: "Intră în contul USV",
        auth_form_desc: "Folosește contul instituțional (@usv.ro / @student.usv.ro).",
        label_role: "Selectează Rolul",
        label_email: "Email instituțional",
        label_pass: "Parolă",
        opt_student: "Student",
        opt_doctorand: "Doctorand / Masterand",
        opt_profesor: "Profesor / Cadru Didactic",
        btn_auth_submit: "Autentificare USV →",
        btn_req_coord: "✉️ Solicită acces de la profesorul coordonator"
    },
    en: {
        btn_book: "Book this room",
        booking_missing: "Select a date and time slot before booking.",
        booking_past: "Choose a time slot that starts in the future.",
        booking_pending: "Saving your booking…",
        booking_failed: "Your booking could not be saved.",
        booking_connection: "The connection was interrupted and your booking could not be verified. Try the same time slot again to check whether it was saved.",
        booking_confirmed: "Booking confirmed",
        booking_awaiting: "Request sent — awaiting professor approval",
        booking_error_SLOT_TAKEN: "This room is booked or under maintenance during that time. Choose another time slot.",
        booking_error_USER_OVERLAP: "You already have a booking during that time.",
        booking_error_IN_THE_PAST: "Choose a time slot that starts in the future.",
        booking_error_FORBIDDEN: "Your account does not have the required permission.",
        booking_error_INVALID_STATE: "This room is no longer available for booking.",
        booking_error_NOT_FOUND: "This room no longer exists.",
        booking_error_TOO_MANY_ATTEMPTS: "Too many attempts. Please try again later.",
        nav_title: "Lab Reservations",
        nav_labs: "Laboratories",
        nav_avail: "Availability",
        nav_my_res: "My Reservations",
        btn_logout: "Log out",
        auth_error_required: "Enter your email address and password.",
        auth_error_email: "Enter a valid email address.",
        auth_error_credentials: "The email address or password is incorrect.",
        auth_error_role: "The selected role does not match this account. Please choose the correct role and try again.",
        auth_error_unavailable: "Login is temporarily unavailable. Please try again.",
        search_missing: "Please select the date and time interval.",
        auth_failed_title: "Sign-in failed",
        hero_badge: "SPACE FOR YOUR IDEAS",
        hero_title: "The right lab.<br>At the right time.",
        hero_desc: "Find and book rooms for lab work or research in Building C. Check facilities, select the time slot, and continue with your USV account.",
        link_search: "Search room ↓",
        link_explore: "Explore floors ↗",
        map_header: "C / ACADEMIC RESOURCES",
        map_title: "GUIDELINE SCHEME",
        map_footer: "FLOORS 1–4 / BUILDING C",
        filter_title: "What space do you need?",
        filter_demo: "FILTER CONFIGURATION",
        label_date: "Date",
        label_time: "Time interval",
        label_seats: "Number of seats",
        label_eq: "Equipment",
        option_time: "Choose time...",
        option_seats: "Choose seats...",
        option_eq: "Choose equipment...",
        eq_calc: "Computers",
        eq_research: "Research stations",
        eq_print: "Oscilloscopes / Printers",
        btn_search_action: "Search room 🔍",
        tag_floors: "All floors ⌄",
        tag_research: "+ Research stations",
        tag_equip: "+ Oscilloscopes / printers",
        check_disp: "Only available rooms",
        sec_code: "01 / ORIENTATION & AVAILABILITY",
        sec_title: "See the space. Choose the slot.",
        sec_desc: "An hourly schedule and floor map obtained for the selected date.",
        legend_green: "Available",
        legend_blue: "Occupied",
        legend_yellow: "Maintenance",
        legend_gray: "Unavailable",
        sched_title: "Results for selected date",
        sched_sub: "2026 / FILTERED RESULTS",
        tab_day: "Day",
        tab_week: "Week",
        col_room: "ROOM",
        dept_info: "Informatics",
        dept_sys: "Systems",
        dept_elec: "Electronics",
        cards_title: "Clear facilities. Simple choices.",
        cards_desc: "Detailed comparison of suitable rooms for your project or practice.",
        btn_choose: "Choose this lab",
        btn_details: "View schedule details ↗",
        stat_pc: "PCs",
        stat_mon: "Monitors",
        stat_srv: "Servers",
        stat_kit: "Kits",
        stat_osc: "Oscilloscopes",
        stat_comp: "Components",
        stat_print: "Printers",
        stat_scan: "3D Scanners",
        stat_iot: "IoT Kits",
        stat_gpu: "Graphics stations",
        stat_tab: "Tablets",
        stat_proj: "Projectors",
        auth_box_title: "Your account, the right access.",
        auth_box_desc: "Depending on your university role, the system provides specific permissions for booking:",
        role_prof_title: "Professor:",
        role_prof_desc: "Direct approval and priority access to extended resources.",
        role_doc_title: "PhD student & Researcher:",
        role_doc_desc: "Access to advanced equipment and night slots.",
        role_stud_title: "Student:",
        role_stud_desc: "Quick bookings within department-set intervals.",
        auth_form_title: "Login to USV account",
        auth_form_desc: "Use your institutional account (@usv.ro / @student.usv.ro).",
        label_role: "Select Role",
        label_email: "Institutional email",
        label_pass: "Password",
        opt_student: "Student",
        opt_doctorand: "PhD / Master Student",
        opt_profesor: "Professor / Teaching Staff",
        btn_auth_submit: "USV Login →",
        btn_req_coord: "✉️ Request access from coordinating professor"
    }
};

// Datele reale pe etaje încărcate din backend (cu fallback static)
let saliPeEtaje = { 0: [], 1: [], 2: [], 3: [], 4: [] };
let etajSelectat = 2;
let salaSelectataHarta = null;

let currentLang = localStorage.getItem("preferredLang") || "ro";

document.addEventListener("DOMContentLoaded", () => {
    console.log("Aplicația a pornit cu succes.");
    inregistreazaEvenimente();
    if (typeof schimbaLimba === "function") schimbaLimba(currentLang);
    if (document.querySelector(".labs-cards-grid")) incarcaSaliDinBackend();
});

/**
 * Înregistrează ascultătorii de evenimente pentru elementele din pagină.
 */
function inregistreazaEvenimente() {
    for (const id of ["filter-date", "filter-time", "auth-email", "auth-pass"]) {
        const field = document.getElementById(id);
        field?.addEventListener("input", () => { if (field.value) field.removeAttribute("aria-invalid"); });
        field?.addEventListener("change", () => { if (field.value) field.removeAttribute("aria-invalid"); });
    }
    const selectRol = document.getElementById("user-role");
    const btnCerere = document.getElementById("btn-cerere-coordonator");

    if (selectRol && btnCerere) {
        selectRol.addEventListener("change", (event) => {
            if (event.target.value === "doctorand") {
                btnCerere.style.display = "block";
            } else {
                btnCerere.style.display = "none";
            }
        });
    }

    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-mode");
            const isDark = document.body.classList.contains("dark-mode");
            themeBtn.innerText = isDark ? "☀️" : "🌙";
            localStorage.setItem("theme", isDark ? "dark" : "light");
        });
    }

    const langRO = document.getElementById("lang-ro");
    const langEN = document.getElementById("lang-en");

    if (langRO && langEN) {
        langRO.addEventListener("click", () => schimbaLimba("ro"));
        langEN.addEventListener("click", () => schimbaLimba("en"));
    }

    const tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach(btn => {
        btn.addEventListener("click", (event) => {
            tabBtns.forEach(b => b.classList.remove("active"));
            event.target.classList.add("active");
        });
    });

    document.getElementById("btn-logout")?.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        location.replace("login.html");
    });

    for (const id of ['filter-date', 'filter-time', 'filter-seats']) {
        document.getElementById(id)?.addEventListener('change', () => {
            actualizeazaButoaneRezervare();
            if (typeof actualizeazaCalendarEtaj === 'function') actualizeazaCalendarEtaj(etajSelectat);
            document.querySelectorAll('.room-availability').forEach(message => {
                message.textContent = '';
                delete message.dataset.state;
            });
        });
    }
    const authForm = document.getElementById("auth-form");
    authForm?.addEventListener("input", () => afiseazaEroareAutentificare());
    authForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        gestioneazaAutentificarea();
    });
}

/**
 * Populează harta pe etaje din lista de săli returnată de backend.
 */
function actualizeazaHartaDinSali(rooms) {
    const grupate = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    rooms.forEach(room => {
        let etaj = parseInt(String(room.floor ?? "").replace(/\D/g, ""), 10);
        if (Number.isNaN(etaj) || !grupate[etaj]) {
            const matchNume = String(room.name || "").match(/([0-4])\d{2}/);
            if (matchNume) etaj = Number(matchNume[1]);
        }
        if (!Number.isNaN(etaj) && grupate[etaj]) {
            grupate[etaj].push(room);
        }
    });
    Object.keys(grupate).forEach(k => {
        grupate[k].sort((a, b) => a.name.localeCompare(b.name));
    });
    saliPeEtaje = grupate;
    actualizeazaSumarEtaje();
    schimbaEtaj(etajSelectat);
}

/**
 * Actualizează contoarele E01-E04 din footer-ul hărții pe etaje.
 */
function actualizeazaSumarEtaje() {
    const footerCols = document.querySelectorAll(".floor-summary-footer > div");
    if (footerCols.length < 5) return;
    const rolCurent = (localStorage.getItem("userRole") || "student").toLowerCase();

    const ocupate = window.__saliOcupatePeInterval || new Set();
    [0, 1, 2, 3, 4].forEach((etaj, idx) => {
        const lista = saliPeEtaje[etaj] || [];
        const active = lista.filter(r => r.active && !ocupate.has(r.id)).length;
        const restrictionat = false;
        const strongEl = footerCols[idx].querySelector("strong");
        if (!strongEl) return;

        if (restrictionat) {
            strongEl.textContent = currentLang === "ro" ? "Restricționat" : "Restricted";
        } else if (lista.length === 0) {
            strongEl.textContent = currentLang === "ro" ? "0 săli" : "0 rooms";
        } else {
            strongEl.textContent = currentLang === "ro"
                ? `${active} / ${lista.length} libere`
                : `${active} / ${lista.length} free`;
        }
    });
}

/**
 * Schimbă etajul activ și afișează schița interactivă a laboratoarelor.
 * @param {number} numarEtaj - Numărul etajului (1-4).
 */
/**
 * Comută limba interfeței (RO / EN) și actualizează elementele dinamice.
 */
function aplicaTraduceriRamase(lang) {
    document.querySelectorAll(".floor-tab").forEach(tab => {
        const txt = tab.textContent.trim();
        if (/^Parter$/i.test(txt) || /^Ground Floor$/i.test(txt)) {
            tab.textContent = lang === "ro" ? "Parter" : "Ground Floor";
        } else {
            const m = txt.match(/^(?:Etaj|Floor)\s*(\d+)(.*)$/i);
            if (m) tab.textContent = `${lang === "ro" ? "Etaj" : "Floor"} ${m[1]}${m[2]}`;
        }
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        if (node.parentElement && ["SCRIPT", "STYLE", "OPTION"].includes(node.parentElement.tagName)) continue;
        let t = node.nodeValue;
        if (lang === "en") {
            t = t.replace(/Explorează Corp C/g, "Explore Building C")
                 .replace(/CORP C\s*\/\s*SUCEAVA/g, "BUILDING C / SUCEAVA")
                 .replace(/CORP C\s*·\s*PARTER/g, "BUILDING C · GROUND FLOOR")
                 .replace(/CORP C\s*·\s*ETAJ\s*(\d+)/g, "BUILDING C · FLOOR $1")
                 .replace(/PARTER\s*\/\s*ETAJ\s*00/g, "GROUND FLOOR / FLOOR 00")
                 .replace(/SCHEMĂ\s*\/\s*FĂRĂ\s*SCARĂ/g, "SCHEMATIC / NOT TO SCALE")
                 .replace(/ETAJ\s*0(\d+)/g, "FLOOR 0$1")
                 .replace(/\bParter\b/g, "Ground Floor")
                 .replace(/\bEtaj\s+(\d+)/g, "Floor $1")
                 .replace(/\b(\d+)\s+săli\b/g, "$1 rooms")
                 .replace(/\b(\d+)\s+SĂLI\b/g, "$1 ROOMS")
                 .replace(/\blocuri\b/g, "seats")
                 .replace(/\blibere\b/g, "free")
                 .replace(/Vezi disponibilitatea/g, "Check availability");
        } else {
            t = t.replace(/Explore Building C/g, "Explorează Corp C")
                 .replace(/BUILDING C\s*\/\s*SUCEAVA/g, "CORP C / SUCEAVA")
                 .replace(/BUILDING C\s*·\s*GROUND FLOOR/g, "CORP C · PARTER")
                 .replace(/BUILDING C\s*·\s*FLOOR\s*(\d+)/g, "CORP C · ETAJ $1")
                 .replace(/GROUND FLOOR\s*\/\s*FLOOR\s*00/g, "PARTER / ETAJ 00")
                 .replace(/SCHEMATIC\s*\/\s*NOT\s*TO\s*SCALE/g, "SCHEMĂ / FĂRĂ SCARĂ")
                 .replace(/FLOOR\s*0(\d+)/g, "ETAJ 0$1")
                 .replace(/\bGround Floor\b/g, "Parter")
                 .replace(/\bFloor\s+(\d+)/g, "Etaj $1")
                 .replace(/\b(\d+)\s+rooms\b/g, "$1 săli")
                 .replace(/\b(\d+)\s+ROOMS\b/g, "$1 SĂLI")
                 .replace(/\bseats\b/g, "locuri")
                 .replace(/\bfree\b/g, "libere")
                 .replace(/Check availability/g, "Vezi disponibilitatea");
        }
        if (node.nodeValue !== t) node.nodeValue = t;
    }
}

async function schimbaLimba(lang) {
    currentLang = lang;
    localStorage.setItem("preferredLang", lang);
    const langRO = document.getElementById("lang-ro");
    const langEN = document.getElementById("lang-en");

    if (langRO && langEN) {
        if (lang === "ro") {
            langRO.className = "lang-active";
            langEN.className = "lang-inactive";
        } else {
            langRO.className = "lang-inactive";
            langEN.className = "lang-active";
        }
    }

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (translations[lang] && translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    if (typeof actualizeazaContoareEtaje === "function") actualizeazaContoareEtaje();
    if (typeof schimbaEtaj === "function") schimbaEtaj(etajSelectat);
    if (typeof actualizeazaButoaneRezervare === "function") actualizeazaButoaneRezervare();
    if (typeof actualizeazaCalendarEtaj === "function") await actualizeazaCalendarEtaj(etajSelectat);

    const weekBtn = Array.from(document.querySelectorAll(".tab-btn")).find(
        b => b.classList.contains("active") && /săpt|week/i.test(b.textContent)
    );
    if (weekBtn && typeof randeazaSaptamanaCalendar === "function") {
        await randeazaSaptamanaCalendar(etajSelectat);
    }

    aplicaTraduceriRamase(lang);
}
function schimbaEtaj(numarEtaj) {
    setTimeout(() => { if (typeof aplicaTraduceriRamase === 'function') aplicaTraduceriRamase(currentLang); }, 0);
    if (typeof actualizeazaCalendarEtaj === 'function') actualizeazaCalendarEtaj(numarEtaj);
    const infoPanel = document.getElementById('room-inspector');
    if (infoPanel) infoPanel.innerHTML = '<span style="color:#64748b;font-size:13px;">💡 Apasă pe orice sală de pe hartă pentru a vedea dotările și a o localiza.</span>';
    etajSelectat = numarEtaj;
    const etajTabs = document.querySelectorAll(".floor-tab");
    etajTabs.forEach((tab, index) => {
        tab.classList.toggle("active", index === numarEtaj);
    });

    const floorLabel = document.querySelector(".floor-subhead span");
    if (floorLabel) {
        floorLabel.innerText = numarEtaj === 0 ? (currentLang === "ro" ? "PARTER / ETAJ 00" : "GROUND FLOOR / FLOOR 00") : `${currentLang === "ro" ? "ETAJ" : "FLOOR"} 0${numarEtaj}`;
    }

    const roomsGrid = document.querySelector(".floor-rooms-grid");
    if (!roomsGrid) return;

    const listaSali = saliPeEtaje[numarEtaj] || [];
    const rolCurent = (localStorage.getItem("userRole") || "student").toLowerCase();
    const esteRestrictionat = false;
    const necesitaAprobare = (numarEtaj === 1 || numarEtaj === 4) && rolCurent === "student";

    roomsGrid.innerHTML = "";
    roomsGrid.className = "floor-rooms-grid floor-blueprint";

    const stanga = document.createElement("div");
    stanga.className = "floor-wing";
    const hol = document.createElement("div");
    hol.className = "floor-corridor";
    hol.textContent = currentLang === "ro" ? "HOL CENTRAL CORP C" : "CENTRAL HALLWAY";
    const dreapta = document.createElement("div");
    dreapta.className = "floor-wing";

    if (listaSali.length === 0) {
        const gol = document.createElement("div");
        gol.className = "mini-room-box gray";
        gol.innerHTML = `<strong>—</strong><span>${currentLang === "ro" ? "Nicio sală înregistrată" : "No rooms registered"}</span>`;
        stanga.appendChild(gol);
    } else {
        listaSali.forEach((room, idx) => {
            const statusClass = esteRestrictionat ? "gray" : (room.active ? "green" : "yellow");
            const statusText = !room.active
                ? (currentLang === "ro" ? "Mentenanță" : "Maintenance")
                : (necesitaAprobare
                    ? (currentLang === "ro" ? "Necesită aprobare" : "Approval required")
                    : (currentLang === "ro" ? "Disponibil" : "Available"));

            const roomDiv = document.createElement("div");
            roomDiv.className = `mini-room-box ${statusClass}${salaSelectataHarta?.id === room.id ? " selected" : ""}`;
            roomDiv.innerHTML = `
                <strong>${room.name}</strong>
                <span>${statusText}</span>
                <small class="mini-room-meta">${room.capacity ?? "-"} ${currentLang === "ro" ? "locuri" : "seats"}</small>
            `;
            roomDiv.addEventListener("click", () => afiseazaDetaliiSalaHarta(room, esteRestrictionat));

            if (idx % 2 === 0) stanga.appendChild(roomDiv);
            else dreapta.appendChild(roomDiv);
        });
    }

    roomsGrid.append(stanga, hol, dreapta);

    const warningNote = document.querySelector(".floor-warning-note");
    if (warningNote) {
        warningNote.textContent = esteRestrictionat
            ? (currentLang === "ro"
                ? "🔒 Atenție: Etajele 1 și 4 necesită autorizare specială pentru conturile de student."
                : "🔒 Warning: Floors 1 and 4 require special authorization for student accounts.")
            : (currentLang === "ro"
                ? "💡 Apasă pe orice sală de pe hartă pentru a vedea dotările și a o localiza."
                : "💡 Click any room on the map to inspect equipment and locate it.");
    }
}

/**
 * Afișează inspectorul cu detalii pentru sala selectată pe hartă.
 */
function afiseazaDetaliiSalaHarta(room, esteRestrictionat) {
    salaSelectataHarta = room;
    schimbaEtaj(etajSelectat);

    const contentBox = document.querySelector(".floor-content-box");
    if (!contentBox) return;

    let inspector = contentBox.querySelector(".floor-room-inspector");
    if (!inspector) {
        inspector = document.createElement("div");
        inspector.className = "floor-room-inspector";
        const footer = contentBox.querySelector(".floor-summary-footer");
        contentBox.insertBefore(inspector, footer);
    }

    const necesitaAprobare = (etajSelectat === 1 || etajSelectat === 4) && (localStorage.getItem("userRole") || "student").toLowerCase() === "student";
    const dotari = room.equipment?.length
        ? room.equipment.join(", ")
        : (currentLang === "ro" ? "Fără dotări specifice" : "No specific equipment");

    inspector.innerHTML = `
        <div class="floor-inspector-header">
            <span>📍 ${room.name} — ${etajSelectat === 0 ? "Parter" : "Etaj " + etajSelectat}</span>
            <span>${room.capacity ?? "-"} ${currentLang === "ro" ? "locuri" : "seats"}</span>
        </div>
        <div><strong>${currentLang === "ro" ? "Dotări:" : "Equipment:"}</strong> ${dotari}</div>
        <button type="button" class="floor-inspector-btn">
            ${necesitaAprobare
                ? (currentLang === "ro" ? "Solicită rezervare (cu aprobare) ↓" : "Request booking (approval required) ↓")
                : (currentLang === "ro" ? "Localizează și rezervă sala ↓" : "Locate and book room ↓")}
        </button>
    `;

    const btn = inspector.querySelector(".floor-inspector-btn");
    btn.disabled = esteRestrictionat;
    btn.addEventListener("click", () => {
        const cards = document.querySelectorAll(".lab-detail-card");
        cards.forEach(c => c.classList.remove("highlighted-room"));
        const target = Array.from(cards).find(c => c.querySelector("h3")?.textContent?.trim() === room.name);
        if (target) {
            target.classList.add("highlighted-room");
            target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });
}

/**
 * Prelucrează căutarea laboratoarelor în funcție de filtrele selectate.
 */
function cautaLaboratoare() {
    const dataSelectata = document.getElementById("filter-date")?.value;
    const intervalSelectat = document.getElementById("filter-time")?.value;

    if (!dataSelectata || !intervalSelectat) {
        notify.warning(translations[currentLang].search_missing);
        for (const id of ["filter-date", "filter-time"]) {
            const field = document.getElementById(id);
            if (field && !field.value) field.setAttribute("aria-invalid", "true");
        }
        return;
    }

    const containerRezultate = document.getElementById("rezultate-container");
    if (containerRezultate) {
        incarcaSaliDinBackend();
        containerRezultate.style.display = "block";
        containerRezultate.scrollIntoView({ behavior: 'smooth' });
    }
}

function afiseazaEroareAutentificare(key) {
    const feedback = document.getElementById("auth-feedback");
    const message = document.getElementById("auth-error");
    feedback.hidden = !key;
    const invalid = key === "auth_error_credentials" || key === "auth_error_required" || key === "auth_error_email" || key === "auth_error_role";
    const roleField = document.getElementById("user-role");
    if (roleField) {
        if (key === "auth_error_role") roleField.setAttribute("aria-invalid", "true");
        else roleField.removeAttribute("aria-invalid");
    }
    for (const id of ["auth-email", "auth-pass"]) {
        const field = document.getElementById(id);
        if (!field) continue;
        if (invalid) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
    }
    if (key) {
        message.dataset.i18n = key;
        message.textContent = translations[currentLang][key];
        notify.error(translations[currentLang][key], { title: translations[currentLang].auth_failed_title });
    } else {
        delete message.dataset.i18n;
        message.textContent = "";
    }
}

/**
 * Gestionează autentificarea utilizatorului trimițând datele către ruta FastAPI a colegului.
 */
async function gestioneazaAutentificarea() {
    const rol = document.getElementById("user-role")?.value;
    const emailField = document.getElementById("auth-email");
    const email = emailField.value.trim();
    afiseazaEroareAutentificare();
    const pass = document.getElementById("auth-pass")?.value;

    if (!email || !pass) {
        afiseazaEroareAutentificare("auth_error_required");
        return;
    }

    if (emailField.validity.typeMismatch) {
        afiseazaEroareAutentificare("auth_error_email");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: email, password: pass, role: rol })
        });

        if (response.status === 403) {
            afiseazaEroareAutentificare("auth_error_role");
            return;
        }

        if ([400, 401].includes(response.status)) {
            afiseazaEroareAutentificare("auth_error_credentials");
            return;
        }

        const data = await response.json();
        if (!response.ok || !data?.access_token) {
            afiseazaEroareAutentificare("auth_error_unavailable");
            return;
        }

        // Salvăm token-ul JWT primit de la backend-ul colegului
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("userRole", data.user?.role || rol);

        if (data.must_change_password) {
            location.replace("change-password.html");
            return;
        }

        location.replace("./#search");
    } catch {
        afiseazaEroareAutentificare("auth_error_unavailable");
    }
}

/**
 * Prelucrează cererea de acces trimisă către profesorul coordonator.
 */
function cereAccesCoordonator() {
    notify.success(currentLang === "ro"
        ? "Cererea de acces a fost trimisă cu succes către profesorul coordonator."
        : "Access request successfully sent to the coordinating professor.");
}

/**
 * Încarcă lista de laboratoare direct din backend-ul FastAPI folosind token-ul JWT (dacă există).
 */
async function incarcaSaliDinBackend() {
    const token = localStorage.getItem("token");
    if (!token) {
        return; // Dacă utilizatorul nu este logat, folosim datele statice locale
    }

    try {
        const filters = new URLSearchParams();
        const capacity = document.getElementById("filter-seats")?.value;
        const equipment = document.getElementById("filter-eq")?.value;
        if (capacity) filters.set("capacity", capacity);
        if (equipment) filters.set("equipment", equipment);
        const response = await fetch(`${API_URL}/rooms?${filters}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("userRole");
            location.replace("login.html");
            return;
        }

        const data = await response.json();
        if (response.status === 403 && data.details?.must_change_password) {
            location.replace("change-password.html");
            return;
        }
        if (!response.ok) throw new Error(data.message || "Nu se pot încărca sălile.");
        afiseazaSali(data);
        actualizeazaHartaDinSali(data);
    } catch (error) {
        const grid = document.querySelector(".labs-cards-grid");
        grid.textContent = currentLang === "ro"
            ? "Sălile nu au putut fi încărcate. Încearcă din nou căutarea."
            : "Rooms could not be loaded. Please search again.";
    }
}

function afiseazaSali(rooms) {
    setTimeout(() => { if (typeof aplicaTraduceriRamase === 'function') aplicaTraduceriRamase(currentLang); }, 0);
    const grid = document.querySelector('.labs-cards-grid');
    grid.replaceChildren();
    const equipmentFilter = document.getElementById('filter-eq');
    if (!equipmentFilter.dataset.loaded) {
        equipmentFilter.replaceChildren(equipmentFilter.options[0]);
        const names = [...new Set(rooms.flatMap(room => room.equipment))].sort();
        for (const name of names) {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            equipmentFilter.appendChild(option);
        }
        equipmentFilter.dataset.loaded = 'true';
    }
    const activeRooms = rooms.filter(room => room.active);
    if (!activeRooms.length) {
        grid.textContent = currentLang === 'ro' ? 'Nu există săli pentru filtrele alese.' : 'No rooms match these filters.';
    }
    for (const room of activeRooms) {
        const card = document.createElement('div');
        card.className = 'lab-detail-card';
        const title = document.createElement('h3');
        title.textContent = room.name;
        const info = document.createElement('p');
        const capacity = room.capacity == null ? (currentLang === 'ro' ? 'Capacitate nespecificată' : 'Capacity unspecified') : `${room.capacity} ${currentLang === 'ro' ? 'locuri' : 'seats'}`;
        info.textContent = room.floor == null ? capacity : `${capacity} · ${currentLang === 'ro' ? 'Etaj' : 'Floor'} ${room.floor}`;
        const equipment = document.createElement('p');
        equipment.textContent = room.equipment.join(', ');
        const availability = document.createElement('p');
        availability.className = 'room-availability';
        availability.setAttribute('role', 'status');
        const bookingButton = document.createElement('button');
        bookingButton.type = 'button';
        bookingButton.className = 'btn-card-action primary booking-button';
        bookingButton.dataset.i18n = 'btn_book';
        bookingButton.textContent = translations[currentLang].btn_book;
        bookingButton.setAttribute('aria-label', `${translations[currentLang].btn_book} ${room.name}`);
        const bookingFeedback = document.createElement('p');
        bookingFeedback.className = 'booking-feedback';
        bookingFeedback.setAttribute('role', 'status');
        bookingFeedback.setAttribute('aria-live', 'polite');
        bookingButton.addEventListener('click', async () => {
            await rezervaLaborator(room, bookingButton, bookingFeedback);
            if (bookingFeedback.dataset.state === 'success') {
                availability.textContent = '';
                delete availability.dataset.state;
            }
        });
        card.append(title, info, equipment, bookingButton, bookingFeedback, availability);
        grid.appendChild(card);
    }
}

function esteDisponibila(intervals, slot) {
    const start = new Date(slot.startTime).getTime();
    const end = new Date(slot.endTime).getTime();
    return intervals.some(interval => new Date(interval.start_time).getTime() <= start
        && new Date(interval.end_time).getTime() >= end);
}

function descrieDisponibilitatea(available, slot) {
    const label = currentLang === 'ro'
        ? (available ? 'Disponibilă' : 'Indisponibilă')
        : (available ? 'Available' : 'Unavailable');
    return `${label} · ${slot.date} · ${slot.time}`;
}

function intervalRezervareSelectat() {
    const date = document.getElementById('filter-date').value;
    const time = document.getElementById('filter-time').value;
    if (!date || !time) throw new Error(translations[currentLang].booking_missing);
    const [start, end] = time.split('-');
    const startTime = dataOraBucuresti(date, start);
    let endDate = date;
    if (end <= start) {
        const d = new Date(`${date}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + 1);
        endDate = d.toISOString().slice(0, 10);
    }
    const endTime = dataOraBucuresti(endDate, end);
    if (new Date(startTime) <= new Date()) throw new Error(translations[currentLang].booking_past);
    return { date, time, key: `${date}|${time}`, startTime, endTime };
}

function dataOraBucuresti(date, time) {
    const reference = new Date(`${date}T${time}:00Z`);
    const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    const parts = Object.fromEntries(formatter.formatToParts(reference).map(part => [part.type, part.value]));
    const localAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day),
        Number(parts.hour), Number(parts.minute), Number(parts.second));
    const offset = localAsUtc - reference.getTime();
    return new Date(reference.getTime() - offset).toISOString();
}

function actualizeazaButoaneRezervare() {
    const key = `${document.getElementById('filter-date').value}|${document.getElementById('filter-time').value}`;
    document.querySelectorAll('.booking-button').forEach(button => {
        button.disabled = button.dataset.pending === 'true' || button.dataset.bookedSlot === key;
    });
}

async function gasesteRezervarea(roomId, slot) {
    const response = await fetch(`${API_URL}/bookings/me`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    if (!response.ok) return null;
    const bookings = await response.json();
    return bookings.find(booking => String(booking.room_id) === String(roomId)
        && ['confirmata', 'in_asteptare'].includes(booking.database_status)
        && new Date(booking.start_time).getTime() === new Date(slot.startTime).getTime()
        && new Date(booking.end_time).getTime() === new Date(slot.endTime).getTime());
}

async function rezervaLaborator(room, button, feedback) {
    let slot;
    try {
        slot = intervalRezervareSelectat();
    } catch (error) {
        feedback.dataset.state = 'error';
        feedback.textContent = error.message;
        return;
    }
    button.dataset.pending = 'true';
    actualizeazaButoaneRezervare();
            if (typeof actualizeazaCalendarEtaj === 'function') actualizeazaCalendarEtaj(etajSelectat);
    feedback.dataset.state = 'pending';
    feedback.textContent = translations[currentLang].booking_pending;
    const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`
    };
    let booking;
    try {
        let response;
        try {
            response = await fetch(`${API_URL}/bookings`, {
                method: 'POST', headers,
                body: JSON.stringify({ room_id: String(room.id), start_time: slot.startTime, end_time: slot.endTime })
            });
            if (response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userRole');
                location.replace('login.html');
                return;
            }
            if (response.ok) booking = await response.json();
        } catch {
            // A lost response can follow a committed insert. Read back before allowing a retry.
            booking = await gasesteRezervarea(room.id, slot);
            if (!booking) throw new Error(translations[currentLang].booking_connection);
        }
        if (!booking && response.status === 409) booking = await gasesteRezervarea(room.id, slot);
        if (!booking) {
            const data = await response.json();
            throw new Error(translations[currentLang][`booking_error_${data.code}`]
                || data.message || translations[currentLang].booking_failed);
        }
        button.dataset.bookedSlot = slot.key;
        button.dataset.unavailableSlot = slot.key;
        feedback.dataset.state = 'success';
        const asteptare = booking.database_status === 'in_asteptare' || booking.status === 'pending';
        const titluRez = `${translations[currentLang][asteptare ? 'booking_awaiting' : 'booking_confirmed']} #${booking.id}`;
        feedback.textContent = `${titluRez} · ${room.name} · ${slot.date} · ${slot.time}`;
        if (asteptare) notify.warning(`${room.name}\n${slot.date} · ${slot.time}`, { title: titluRez, autoClose: 6000 });
        else notify.success(`${room.name}\n${slot.date} · ${slot.time}`, { title: titluRez });
    } catch (error) {
        feedback.dataset.state = 'error';
        feedback.textContent = '';
        notify.error(error.message || translations[currentLang].booking_failed);
    } finally {
        button.dataset.pending = 'false';
        actualizeazaButoaneRezervare();
            if (typeof actualizeazaCalendarEtaj === 'function') actualizeazaCalendarEtaj(etajSelectat);
    }
}









// Navigare din cardul Hero catre harta interactiva pe etaje (LAVIVA-65)
function navigheazaLaEtaj(etaj) {
    document.querySelectorAll('.building-map .floor-bar').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.floor) === Number(etaj));
    });
    const rezultate = document.getElementById('rezultate-container');
    if (rezultate && rezultate.style.display === 'none') {
        rezultate.style.display = 'block';
        const btnCauta = document.querySelector('.btn-search');
        if (btnCauta) btnCauta.click();
    }
    if (typeof schimbaEtaj === 'function') {
        setTimeout(() => schimbaEtaj(etaj), 50);
    }
    const mapCard = document.getElementById('floors-map-card');
    if (mapCard) {
        mapCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
window.navigheazaLaEtaj = navigheazaLaEtaj;

// Calendar dinamic pe etaje, data si interval orar selectat (LAVIVA-7)
let calendarRequestToken = 0;
let calendarViewMode = 'day';

function formateazaDataCalendar(isoDate) {
    if (!isoDate) return currentLang === 'ro' ? 'Selectează o dată' : 'Select a date';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const locale = currentLang === 'ro' ? 'ro-RO' : 'en-US';
    const text = dt.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    });
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function intervalSelectatOre() {
    const val = document.getElementById('filter-time')?.value || '';
    if (!val.includes('-')) return null;
    const [s, e] = val.split('-');
    return {
        start: parseInt(s.split(':')[0], 10),
        end: parseInt(e.split(':')[0], 10)
    };
}

async function actualizeazaCalendarEtaj(numarEtaj = etajSelectat) {
    setTimeout(() => { if (typeof aplicaTraduceriRamase === 'function') aplicaTraduceriRamase(currentLang); }, 50);
    if (typeof initSwitchZiSaptamana === 'function') initSwitchZiSaptamana();
    if (calendarViewMode === 'week' && typeof randeazaSaptamanaCalendar === 'function') { return randeazaSaptamanaCalendar(numarEtaj); }
    const scheduleCard = document.querySelector('.schedule-card');
    const hoursRow = scheduleCard?.querySelector('.hours-row');
    if (!scheduleCard || !hoursRow) return;

    const dateInput = document.getElementById('filter-date');
    const selectedDate = dateInput?.value || new Date().toISOString().slice(0, 10);

    const titleEl = document.getElementById('Afisare-data-selectata');
    if (titleEl) titleEl.textContent = formateazaDataCalendar(selectedDate);

    const subDateEl = scheduleCard.querySelector('.sub-date');
    if (subDateEl) {
        const etajLabel = numarEtaj === 0 ? 'PARTER' : `ETAJ ${numarEtaj}`;
        subDateEl.textContent = `CORP C · ${etajLabel}`;
    }

    const allFloorRooms = (typeof saliPeEtaje !== 'undefined' && Array.isArray(saliPeEtaje[numarEtaj]))
        ? saliPeEtaje[numarEtaj]
        : [];
    const minSeats = parseInt(document.getElementById('filter-seats')?.value || '0', 10) || 0;
    const rooms = minSeats > 0
        ? allFloorRooms.filter(r => (Number(r.capacity) || 0) >= minSeats)
        : allFloorRooms;

    scheduleCard.querySelectorAll('.room-row, .schedule-empty-msg').forEach(el => el.remove());

    if (!rooms.length) {
        const etajNume = numarEtaj === 0 ? 'Parter' : `Etajul ${numarEtaj}`;
        const sugestie = minSeats >= 30
            ? (currentLang === 'ro' ? ' Încearcă Etaj 2 sau Etaj 3.' : ' Try Floor 2 or Floor 3.')
            : '';
        const msg = minSeats > 0
            ? (currentLang === 'ro'
                ? `Nicio sală la ${etajNume} nu are minim ${minSeats} ${currentLang === "ro" ? "locuri" : "seats"}.${sugestie}`
                : `No room on ${etajNume} has at least ${minSeats} seats.${sugestie}`)
            : (currentLang === 'ro'
                ? `Nu există săli înregistrate pentru ${etajNume}.`
                : `No rooms registered for ${etajNume}.`);
        hoursRow.insertAdjacentHTML(
            'afterend',
            `<div class="schedule-empty-msg" style="padding:18px 12px;color:#64748b;font-size:13px;text-align:center;">${msg}</div>`
        );
        return;
    }

    const role = localStorage.getItem('userRole') || 'student';
    const [ySel, mSel, dSel] = selectedDate.split('-').map(Number);
    const ziSaptSel = new Date(Date.UTC(ySel, mSel - 1, dSel, 12, 0, 0)).getUTCDay();
    const blocatWeekend = ziSaptSel === 0 || (ziSaptSel === 6 && role.toLowerCase() === 'student');
    const esteRestrictionat = blocatWeekend;
    const ore = [8, 9, 10, 11, 12, 13, 14, 15];
    hoursRow.innerHTML = '<div class="col-room-title"></div>' + ore.map(o => '<div class="hour-col">' + String(o).padStart(2, '0') + '</div>').join('');
    const selRange = intervalSelectatOre();
    const token = ++calendarRequestToken;

    const availMap = {};
    if (!esteRestrictionat) {
        await Promise.all(rooms.map(async (room) => {
            try {
                const res = await fetch(
                    `${API_URL}/rooms/${encodeURIComponent(room.id)}/availability?date=${encodeURIComponent(selectedDate)}`,
                    { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
                );
                availMap[room.id] = res.ok ? await res.json() : null;
            } catch {
                availMap[room.id] = null;
            }
        }));
    }

    if (token !== calendarRequestToken) return;

    // Stergem doar randurile .room-row existente, pastrand intacta structura .schedule-card
    

    const rowsHtml = rooms.map(room => {
        const subLabel = room.department || room.type || `${room.capacity} ${currentLang === "ro" ? "locuri" : "seats"}`;
        const intervals = availMap[room.id];

        const slotsHtml = ore.map(ora => {
            const isOutlined = selRange && ora >= selRange.start && ora < selRange.end;
            const outlineCls = isOutlined ? ' outline' : '';

            if (esteRestrictionat) {
                return `<div class="slot gray${outlineCls}" title="Indisponibil">×</div>`;
            }

            let isFree = true;
            if (Array.isArray(intervals) && typeof dataOraBucuresti === 'function' && typeof esteDisponibila === 'function') {
                const startStr = `${String(ora).padStart(2, '0')}:00`;
                const endStr = `${String(ora + 1).padStart(2, '0')}:00`;
                isFree = esteDisponibila(intervals, {
                    startTime: dataOraBucuresti(selectedDate, startStr),
                    endTime: dataOraBucuresti(selectedDate, endStr)
                });
            }

            return isFree
                ? `<div class="slot green${outlineCls}" title="${String(ora).padStart(2, '0')}:00 - Disponibil">·</div>`
                : `<div class="slot blue${outlineCls}" title="${String(ora).padStart(2, '0')}:00 - Ocupat">—</div>`;
        }).join('');

        return `
            <div class="room-row">
                <div class="room-info"><strong>${room.id}</strong><span>${subLabel}</span></div>
                ${slotsHtml}
            </div>
        `;
    }).join('');

    hoursRow.insertAdjacentHTML('afterend', rowsHtml);
}
window.actualizeazaCalendarEtaj = actualizeazaCalendarEtaj;

// Modul Saptamana (separat, fara sa afecteze modul Zi)
function initSwitchZiSaptamana() {
    const tabs = document.querySelectorAll('.schedule-tabs .tab-btn');
    if (tabs.length < 2 || tabs[0].dataset.bound === '1') return;
    tabs[0].dataset.bound = '1';
    tabs[1].dataset.bound = '1';

    tabs[0].addEventListener('click', () => {
        calendarViewMode = 'day';
        tabs[0].classList.add('active');
        tabs[1].classList.remove('active');
        actualizeazaCalendarEtaj(etajSelectat);
    });

    tabs[1].addEventListener('click', () => {
        calendarViewMode = 'week';
        tabs[1].classList.add('active');
        tabs[0].classList.remove('active');
        actualizeazaCalendarEtaj(etajSelectat);
    });
}

function getZileSaptamana(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const base = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const dayOfWeek = base.getUTCDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(base);
    monday.setUTCDate(base.getUTCDate() + diffToMonday);

    const zileRo = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
    const zileEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    for (let i = 0; i < 6; i++) {
        const dt = new Date(monday);
        dt.setUTCDate(monday.getUTCDate() + i);
        const iso = dt.toISOString().slice(0, 10);
        const dayNum = String(dt.getUTCDate()).padStart(2, '0');
        result.push({ iso, label: `${currentLang === 'ro' ? zileRo[i] : zileEn[i]} ${dayNum}`, dt });
    }
    return result;
}

async function randeazaSaptamanaCalendar(numarEtaj = etajSelectat) {
    const scheduleCard = document.querySelector('.schedule-card');
    const hoursRow = scheduleCard?.querySelector('.hours-row');
    if (!scheduleCard || !hoursRow) return;

    const selectedDate = document.getElementById('filter-date')?.value || new Date().toISOString().slice(0, 10);
    const zile = getZileSaptamana(selectedDate);
    const locale = currentLang === 'ro' ? 'ro-RO' : 'en-US';

    const titleEl = document.getElementById('Afisare-data-selectata');
    if (titleEl) {
        const startTxt = zile[0].dt.toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
        const endTxt = zile[5].dt.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        titleEl.textContent = `${startTxt} – ${endTxt}`;
    }

    const subDateEl = scheduleCard.querySelector('.sub-date');
    if (subDateEl) {
        const etajLabel = numarEtaj === 0 ? 'PARTER' : `ETAJ ${numarEtaj}`;
        subDateEl.textContent = `CORP C · ${etajLabel}`;
    }

    hoursRow.innerHTML = '<div class="col-room-title"></div>' +
        zile.map(z => `<div class="hour-col">${z.label}</div>`).join('');

    const allFloorRooms = (typeof saliPeEtaje !== 'undefined' && Array.isArray(saliPeEtaje[numarEtaj]))
        ? saliPeEtaje[numarEtaj]
        : [];
    const minSeats = parseInt(document.getElementById('filter-seats')?.value || '0', 10) || 0;
    const rooms = minSeats > 0
        ? allFloorRooms.filter(r => (Number(r.capacity) || 0) >= minSeats)
        : allFloorRooms;

    scheduleCard.querySelectorAll('.room-row, .schedule-empty-msg').forEach(el => el.remove());

    if (!rooms.length) {
        const etajNume = numarEtaj === 0 ? 'Parter' : `Etajul ${numarEtaj}`;
        hoursRow.insertAdjacentHTML(
            'afterend',
            `<div class="schedule-empty-msg" style="padding:18px 12px;color:#64748b;font-size:13px;text-align:center;">${
                currentLang === 'ro' ? `Nicio sală disponibilă pentru filtrul selectat la ${etajNume}.` : `No matching rooms on ${etajNume}.`
            }</div>`
        );
        return;
    }

    const role = localStorage.getItem('userRole') || 'student';
    const esteRestrictionat = false;
    const selRange = intervalSelectatOre();
    const token = ++calendarRequestToken;

    const weekMap = {};
    if (!esteRestrictionat) {
        await Promise.all(rooms.map(async (room) => {
            weekMap[room.id] = {};
            await Promise.all(zile.map(async (zi) => {
                try {
                    const res = await fetch(
                        `${API_URL}/rooms/${encodeURIComponent(room.id)}/availability?date=${encodeURIComponent(zi.iso)}`,
                        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
                    );
                    weekMap[room.id][zi.iso] = res.ok ? await res.json() : null;
                } catch {
                    weekMap[room.id][zi.iso] = null;
                }
            }));
        }));
    }

    if (token !== calendarRequestToken) return;

    const rowsHtml = rooms.map(room => {
        const subLabel = room.department || room.type || `${room.capacity} ${currentLang === "ro" ? "locuri" : "seats"}`;
        const slotsHtml = zile.map(zi => {
            const outlineCls = zi.iso === selectedDate ? ' outline' : '';
            const blocatSambataStudent = zi.dt.getUTCDay() === 6 && role.toLowerCase() === 'student';
            if (esteRestrictionat || blocatSambataStudent) {
                const motiv = blocatSambataStudent
                    ? (currentLang === 'ro' ? 'Sâmbăta: doar cercetare' : 'Saturday: research only')
                    : 'Indisponibil';
                return `<div class="slot gray${outlineCls}" title="${motiv}">×</div>`;
            }
            if (false) {
                return `<div class="slot gray${outlineCls}" title="Indisponibil">×</div>`;
            }
            const intervals = weekMap[room.id]?.[zi.iso];
            let hasFree = true;
            if (Array.isArray(intervals)) {
                if (selRange && typeof dataOraBucuresti === 'function' && typeof esteDisponibila === 'function') {
                    const sStr = `${String(selRange.start).padStart(2, '0')}:00`;
                    const eStr = `${String(selRange.end).padStart(2, '0')}:00`;
                    hasFree = esteDisponibila(intervals, {
                        startTime: dataOraBucuresti(zi.iso, sStr),
                        endTime: dataOraBucuresti(zi.iso, eStr)
                    });
                } else {
                    hasFree = intervals.length > 0;
                }
            }
            return hasFree
                ? `<div class="slot green${outlineCls}" title="${zi.label} - Disponibil">·</div>`
                : `<div class="slot blue${outlineCls}" title="${zi.label} - Ocupat">—</div>`;
        }).join('');

        return `
            <div class="room-row">
                <div class="room-info"><strong>${room.id}</strong><span>${subLabel}</span></div>
                ${slotsHtml}
            </div>
        `;
    }).join('');

    hoursRow.insertAdjacentHTML('afterend', rowsHtml);
}

document.addEventListener('DOMContentLoaded', () => { if (typeof initSwitchZiSaptamana === 'function') initSwitchZiSaptamana(); });

// Marcare sloturi gri (Indisponibil) pentru datele/orele din trecut, fara a modifica functiile v1.2
(function () {
    function aziISO() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function marcheazaTrecutInCalendar() {
        const scheduleCard = document.querySelector('.schedule-card');
        if (!scheduleCard) return;

        const selectedDate = document.getElementById('filter-date')?.value || aziISO();
        const azi = aziISO();
        const oraCurenta = new Date().getHours();
        const isWeek = typeof calendarViewMode !== 'undefined' && calendarViewMode === 'week';

        if (isWeek && typeof getZileSaptamana === 'function') {
            const zile = getZileSaptamana(selectedDate);
            scheduleCard.querySelectorAll('.room-row').forEach(row => {
                const slots = row.querySelectorAll('.slot');
                zile.forEach((zi, idx) => {
                    if (zi.iso < azi && slots[idx]) {
                        slots[idx].classList.remove('green', 'blue', 'yellow');
                        slots[idx].classList.add('gray');
                        slots[idx].textContent = '×';
                        slots[idx].title = currentLang === 'ro' ? 'Indisponibil' : 'Unavailable';
                    }
                });
            });
            return;
        }

        const ore = [8, 9, 10, 11, 12, 13, 14, 15];
        scheduleCard.querySelectorAll('.room-row').forEach(row => {
            const slots = row.querySelectorAll('.slot');
            ore.forEach((ora, idx) => {
                const eTrecut = selectedDate < azi || (selectedDate === azi && ora <= oraCurenta);
                if (eTrecut && slots[idx]) {
                    slots[idx].classList.remove('green', 'blue', 'yellow');
                    slots[idx].classList.add('gray');
                    slots[idx].textContent = '×';
                    slots[idx].title = currentLang === 'ro' ? 'Indisponibil' : 'Unavailable';
                }
            });
        });
    }

    if (typeof actualizeazaCalendarEtaj === 'function') {
        const origDay = actualizeazaCalendarEtaj;
        actualizeazaCalendarEtaj = async function (...args) {
            await origDay.apply(this, args);
            marcheazaTrecutInCalendar();
        };
        window.actualizeazaCalendarEtaj = actualizeazaCalendarEtaj;
    }

    if (typeof randeazaSaptamanaCalendar === 'function') {
        const origWeek = randeazaSaptamanaCalendar;
        randeazaSaptamanaCalendar = async function (...args) {
            await origWeek.apply(this, args);
            marcheazaTrecutInCalendar();
        };
    }
})();
// Sincronizare bidirectionala Calendar <-> Harta (LAVIVA-7)
(function () {
    function evidentiazaSalaInCalendar() {
        const scheduleCard = document.querySelector('.schedule-card');
        if (!scheduleCard) return;

        const selectedId = (typeof salaSelectataHarta !== 'undefined' && salaSelectataHarta)
            ? salaSelectataHarta.id
            : null;

        scheduleCard.querySelectorAll('.room-row').forEach(row => {
            const roomId = row.querySelector('.room-info strong')?.textContent?.trim();
            const isSelected = Boolean(selectedId) && roomId === selectedId;
            row.style.backgroundColor = isSelected ? 'rgba(36, 92, 228, 0.06)' : '';
            row.style.outline = isSelected ? '1.5px solid #245CE4' : '';
            row.style.outlineOffset = isSelected ? '2px' : '';
            row.style.borderRadius = isSelected ? '6px' : '';
            row.style.transition = 'background-color 0.15s ease, outline 0.15s ease';
        });
    }

    function selecteazaSalaDinCalendar(roomId, clickedSlotIdx) {
        const floorRooms = (typeof saliPeEtaje !== 'undefined' && Array.isArray(saliPeEtaje[etajSelectat]))
            ? saliPeEtaje[etajSelectat]
            : [];
        const room = floorRooms.find(r => r.id === roomId);
        if (!room) return;

        const role = localStorage.getItem('userRole') || 'student';
        const esteRestrictionat = (etajSelectat === 1 || etajSelectat === 4) && role === 'student';

        // Daca s-a dat click pe un slot verde in modul Zi, preselectam si intervalul orar in filtru
        const isWeek = typeof calendarViewMode !== 'undefined' && calendarViewMode === 'week';
        if (!isWeek && typeof clickedSlotIdx === 'number' && clickedSlotIdx >= 0) {
            const ore = [8, 9, 10, 11, 12, 13, 14, 15];
            const oraStart = ore[clickedSlotIdx];
            const timeSelect = document.getElementById('filter-time');
            if (oraStart !== undefined && timeSelect) {
                const startPrefix = `${String(oraStart).padStart(2, '0')}:00-`;
                const matchedOpt = Array.from(timeSelect.options).find(opt => opt.value.startsWith(startPrefix));
                if (matchedOpt && timeSelect.value !== matchedOpt.value) {
                    timeSelect.value = matchedOpt.value;
                    timeSelect.dispatchEvent(new Event('change'));
                }
            }
        }

        if (typeof afiseazaDetaliiSalaHarta === 'function') {
            afiseazaDetaliiSalaHarta(room, esteRestrictionat);
        }
        evidentiazaSalaInCalendar();
    }

    document.addEventListener('click', (e) => {
        const roomRow = e.target.closest('.schedule-card .room-row');
        if (!roomRow) return;

        const roomId = roomRow.querySelector('.room-info strong')?.textContent?.trim();
        if (!roomId) return;

        const slotEl = e.target.closest('.slot');
        if (slotEl) {
            if (!slotEl.classList.contains('green')) return;
            const slots = Array.from(roomRow.querySelectorAll('.slot'));
            const slotIdx = slots.indexOf(slotEl);
            selecteazaSalaDinCalendar(roomId, slotIdx);
            return;
        }

        if (e.target.closest('.room-info')) {
            selecteazaSalaDinCalendar(roomId, -1);
        }
    });

    if (typeof afiseazaDetaliiSalaHarta === 'function') {
        const origDetails = afiseazaDetaliiSalaHarta;
        afiseazaDetaliiSalaHarta = function (...args) {
            const res = origDetails.apply(this, args);
            evidentiazaSalaInCalendar();
            return res;
        };
        window.afiseazaDetaliiSalaHarta = afiseazaDetaliiSalaHarta;
    }

    if (typeof actualizeazaCalendarEtaj === 'function') {
        const origDay = actualizeazaCalendarEtaj;
        actualizeazaCalendarEtaj = async function (...args) {
            await origDay.apply(this, args);
            evidentiazaSalaInCalendar();
        };
        window.actualizeazaCalendarEtaj = actualizeazaCalendarEtaj;
    }

    if (typeof randeazaSaptamanaCalendar === 'function') {
        const origWeek = randeazaSaptamanaCalendar;
        randeazaSaptamanaCalendar = async function (...args) {
            await origWeek.apply(this, args);
            evidentiazaSalaInCalendar();
        };
    }

    document.addEventListener('DOMContentLoaded', () => {
        const scheduleCard = document.querySelector('.schedule-card');
        if (!scheduleCard) return;
        const obs = new MutationObserver(() => evidentiazaSalaInCalendar());
        obs.observe(scheduleCard, { childList: true });
    });
})();
// Resetare selectie sala cand utilizatorul schimba etajul (LAVIVA-7)
(function () {
    if (typeof schimbaEtaj === 'function') {
        const origSchimbaEtaj = schimbaEtaj;
        schimbaEtaj = function (numarEtaj, ...rest) {
            if (typeof salaSelectataHarta !== 'undefined' && salaSelectataHarta) {
                const saliEtajNou = (typeof saliPeEtaje !== 'undefined' && Array.isArray(saliPeEtaje[numarEtaj]))
                    ? saliPeEtaje[numarEtaj]
                    : [];
                const existaPeEtaj = saliEtajNou.some(r => r.id === salaSelectataHarta.id);
                if (!existaPeEtaj) {
                    salaSelectataHarta = null;
                    const inspector = document.getElementById('room-inspector');
                    if (inspector) {
                        inspector.innerHTML = `<div class="hint-banner" style="background:#FEF3C7;color:#92400E;padding:12px 14px;border-radius:8px;font-size:12px;margin-top:12px;">💡 ${
                            currentLang === 'ro'
                                ? 'Apasă pe orice sală de pe hartă pentru a vedea dotările și a o localiza.'
                                : 'Click any room on the map to view its equipment and locate it.'
                        }</div>`;
                    }
                }
            }
            return origSchimbaEtaj.apply(this, [numarEtaj, ...rest]);
        };
        window.schimbaEtaj = schimbaEtaj;
    }
})();
// Persistenta Dark Mode la reincarcarea paginii (LAVIVA-8)
(function () {
    const savedTheme = localStorage.getItem("theme");
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        if (themeBtn) themeBtn.innerText = "☀️";
    } else if (savedTheme === "light") {
        document.body.classList.remove("dark-mode");
        if (themeBtn) themeBtn.innerText = "🌙";
    }
})();   

// LAVIVA-19: Mentenanta pe interval orar cu blocare reciproca (rezervare <-> mentenanta) si buton gri #64748B
(function () {
    const esteStaff = () => ["profesor", "admin", "cadru_didactic"].includes((localStorage.getItem("userRole") || "").toLowerCase());

    function intervalMentenantaSelectat() {
        const date = document.getElementById("filter-date")?.value;
        const time = document.getElementById("filter-time")?.value;
        if (!date || !time || !time.includes("-")) {
            throw new Error(
                currentLang === "ro"
                    ? "Selectează mai întâi Data și Intervalul orar din filtrele de sus."
                    : "Please select Date and Time interval from the top filters first."
            );
        }
        const [start, end] = time.split("-");
        let endDate = date;
        if (end <= start) {
            const d = new Date(`${date}T12:00:00Z`);
            d.setUTCDate(d.getUTCDate() + 1);
            endDate = d.toISOString().slice(0, 10);
        }
        return {
            date,
            time,
            key: `${date}|${time}`,
            startTime: dataOraBucuresti(date, start),
            endTime: dataOraBucuresti(endDate, end),
        };
    }

    function seteazaStareCard(btn, bookBtn, state) {
        // state: "free" | "maintenance" | "booked"
        const key = `${document.getElementById("filter-date")?.value || ""}|${document.getElementById("filter-time")?.value || ""}`;
        if (btn) {
            btn.disabled = false;
            btn.dataset.isBooked = "false";
            if (state === "maintenance") {
                btn.dataset.inMaintenance = "true";
                btn.style.background = "#64748B";
                btn.textContent = currentLang === "ro" ? "✓ Scoate din mentenanță" : "✓ End maintenance";
            } else {
                btn.dataset.inMaintenance = "false";
                btn.style.background = "#D97706";
                btn.textContent = currentLang === "ro" ? "🔧 Marchează în mentenanță" : "🔧 Set maintenance";
            }
        }
        if (bookBtn) {
            if (state === "maintenance" || state === "booked") {
                bookBtn.dataset.unavailableSlot = key;
                bookBtn.disabled = true;
                bookBtn.style.background = "#94A3B8";
                bookBtn.style.borderColor = "#94A3B8";
                bookBtn.style.cursor = "not-allowed";
                bookBtn.textContent = currentLang === "ro" ? "Sală indisponibilă" : "Room unavailable";
            } else {
                delete bookBtn.dataset.unavailableSlot;
                bookBtn.style.background = "";
                bookBtn.style.borderColor = "";
                bookBtn.style.cursor = "";
                bookBtn.textContent = translations[currentLang].btn_book;
                if (typeof actualizeazaButoaneRezervare === "function") actualizeazaButoaneRezervare();
            }
        }
    }

    // Ne asiguram ca actualizeazaButoaneRezervare pastreaza butonul albastru ca "Sala indisponibila" daca slotul e ocupat sau in mentenanta
    if (typeof actualizeazaButoaneRezervare === "function") {
        const origUpdateBook = actualizeazaButoaneRezervare;
        actualizeazaButoaneRezervare = function () {
            origUpdateBook();
            const key = `${document.getElementById("filter-date")?.value || ""}|${document.getElementById("filter-time")?.value || ""}`;
            document.querySelectorAll(".booking-button").forEach(button => {
                const esteIndisponibil = (button.dataset.unavailableSlot && button.dataset.unavailableSlot === key)
                    || (button.dataset.bookedSlot && button.dataset.bookedSlot === key);
                if (esteIndisponibil) {
                    button.disabled = true;
                    button.style.background = "#94A3B8";
                    button.style.borderColor = "#94A3B8";
                    button.style.cursor = "not-allowed";
                    button.textContent = currentLang === "ro" ? "Sală indisponibilă" : "Room unavailable";
                } else {
                    button.style.background = "";
                    button.style.borderColor = "";
                    button.style.cursor = "";
                    button.textContent = translations[currentLang].btn_book;
                }
            });
            if (typeof window.aplicaFiltruDoarDisponibile === "function") {
                window.aplicaFiltruDoarDisponibile();
            }
        };
        window.actualizeazaButoaneRezervare = actualizeazaButoaneRezervare;
    }

    async function sincronizeazaCarduriMentenanta() {
        const token = localStorage.getItem("token");
        const date = document.getElementById("filter-date")?.value;
        const time = document.getElementById("filter-time")?.value;
        const cards = document.querySelectorAll(".labs-cards-grid .lab-detail-card");
        if (!token || !cards.length) return;

        if (!date || !time || !time.includes("-")) {
            cards.forEach(card => {
                const btn = card.querySelector(".btn-maintenance-toggle");
                const bookBtn = card.querySelector(".booking-button");
                seteazaStareCard(btn, bookBtn, "free");
            });
            return;
        }

        const [start, end] = time.split("-");
        let endDate = date;
        if (end <= start) {
            const d = new Date(`${date}T12:00:00Z`);
            d.setUTCDate(d.getUTCDate() + 1);
            endDate = d.toISOString().slice(0, 10);
        }
        const startIso = dataOraBucuresti(date, start);
        const endIso = dataOraBucuresti(endDate, end);
        const sStart = new Date(startIso).getTime();
        const sEnd = new Date(endIso).getTime();

        await Promise.all(Array.from(cards).map(async (card) => {
            const roomId = card.querySelector("h3")?.textContent?.trim();
            const btn = card.querySelector(".btn-maintenance-toggle");
            const bookBtn = card.querySelector(".booking-button");
            if (!roomId) return;
            try {
                const [maintRes, availRes] = await Promise.all([
                    fetch(`${API_URL}/rooms/${encodeURIComponent(roomId)}/maintenance?date=${encodeURIComponent(date)}`, {
                        headers: { "Authorization": `Bearer ${token}` }
                    }),
                    fetch(`${API_URL}/rooms/${encodeURIComponent(roomId)}/availability?date=${encodeURIComponent(date)}`, {
                        headers: { "Authorization": `Bearer ${token}` }
                    })
                ]);
                const items = maintRes.ok ? await maintRes.json() : [];
                const hitMaint = Array.isArray(items) ? items.find(m => new Date(m.start_time).getTime() < sEnd && new Date(m.end_time).getTime() > sStart) : null;
                let reasonBadge = card.querySelector(".maint-reason-badge");
                if (hitMaint) {
                    if (!reasonBadge) {
                        reasonBadge = document.createElement("div");
                        reasonBadge.className = "maint-reason-badge";
                        reasonBadge.style.cssText = "margin:6px 0 10px 0;padding:6px 10px;border-radius:8px;background:rgba(217,119,6,0.12);color:#B45309;font-size:13px;font-weight:600;";
                        const infoP = card.querySelector("p");
                        if (infoP) infoP.insertAdjacentElement("afterend", reasonBadge);
                        else card.insertBefore(reasonBadge, bookBtn);
                    }
                    reasonBadge.textContent = `🔧 ${hitMaint.reason || (currentLang === "ro" ? "Mentenanță tehnică" : "Technical maintenance")}`;
                } else if (reasonBadge) {
                    reasonBadge.remove();
                }
                if (hitMaint) {
                    seteazaStareCard(btn, bookBtn, "maintenance");
                    return;
                }
                const intervals = availRes.ok ? await availRes.json() : null;
                const isAvail = Array.isArray(intervals) ? esteDisponibila(intervals, { startTime: startIso, endTime: endIso }) : true;
                seteazaStareCard(btn, bookBtn, isAvail ? "free" : "booked");
            } catch {}
        }));
    }

    async function comutaMentenantaInterval(room, btn, bookBtn, feedbackEl) {
        let slot;
        try {
            slot = intervalMentenantaSelectat();
        } catch (err) {
            if (typeof notify !== "undefined") notify.error(err.message);
            if (feedbackEl) {
                feedbackEl.dataset.state = "error";
                feedbackEl.textContent = err.message;
            }
            return;
        }

        const esteDejaInMentenanta = btn.dataset.inMaintenance === "true";
        btn.disabled = true;

        const cereMotivMentenantaModal = (mesaj, valoareImplicita) => new Promise((resolve) => {
            const overlay = document.createElement("div");
            overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;";
            const dark = document.body.classList.contains("dark-mode");
            const box = document.createElement("div");
            box.style.cssText = `width:100%;max-width:440px;background:${dark ? "#1e293b" : "#ffffff"};color:${dark ? "#f8fafc" : "#0f172a"};border-radius:16px;padding:22px 24px;box-shadow:0 20px 45px rgba(0,0,0,0.28);border:1px solid ${dark ? "#334155" : "#e2e8f0"};font-family:inherit;`;
            box.innerHTML = `
                <h4 style="margin:0 0 8px 0;font-size:17px;font-weight:700;">🔧 ${currentLang === "ro" ? "Programare mentenanță" : "Schedule maintenance"}</h4>
                <p style="margin:0 0 14px 0;font-size:14px;opacity:0.85;">${mesaj}</p>
                <input id="ment-reason-input" type="text" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid ${dark ? "#475569" : "#cbd5e1"};background:${dark ? "#0f172a" : "#f8fafc"};color:inherit;font-size:14px;margin-bottom:16px;" />
                <div style="display:flex;justify-content:flex-end;gap:10px;">
                    <button type="button" id="ment-cancel-btn" style="padding:9px 16px;border-radius:10px;border:1px solid ${dark ? "#475569" : "#cbd5e1"};background:transparent;color:inherit;font-weight:600;cursor:pointer;">${currentLang === "ro" ? "Anulează" : "Cancel"}</button>
                    <button type="button" id="ment-ok-btn" style="padding:9px 18px;border-radius:10px;border:none;background:#D97706;color:#ffffff;font-weight:600;cursor:pointer;">${currentLang === "ro" ? "Confirmă" : "Confirm"}</button>
                </div>
            `;
            overlay.appendChild(box);
            document.body.appendChild(overlay);
            const inp = box.querySelector("#ment-reason-input");
            inp.value = valoareImplicita;
            inp.focus();
            inp.select();
            const close = (val) => { overlay.remove(); resolve(val); };
            box.querySelector("#ment-cancel-btn").onclick = () => close(null);
            box.querySelector("#ment-ok-btn").onclick = () => close(inp.value);
            overlay.onclick = (e) => { if (e.target === overlay) close(null); };
            inp.onkeydown = (e) => {
                if (e.key === "Enter") close(inp.value);
                if (e.key === "Escape") close(null);
            };
        });

        try {
            if (!esteDejaInMentenanta) {
                const reason = await cereMotivMentenantaModal(
                    currentLang === "ro"
                        ? `Motiv mentenanță pentru <strong>${room.name}</strong> (${slot.date}, ${slot.time}):`
                        : `Maintenance reason for <strong>${room.name}</strong> (${slot.date}, ${slot.time}):`,
                    "Defecțiune echipament / Mentenanță tehnică"
                );
                if (reason === null) return;

                const res = await fetch(`${API_URL}/rooms/${encodeURIComponent(room.id)}/maintenance`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        start_time: slot.startTime,
                        end_time: slot.endTime,
                        reason
                    })
                });
                if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    if (err.code === "SLOT_TAKEN") {
                        throw new Error(
                            currentLang === "ro"
                                ? "Sala este deja rezervată sau în mentenanță în acest interval."
                                : "This room is already booked or under maintenance in this time slot."
                        );
                    }
                    throw new Error(err.message || "Eroare la salvarea mentenanței.");
                }
                seteazaStareCard(btn, bookBtn, "maintenance");
                const msgMent = currentLang === "ro"
                    ? `🔧 Marcată în mentenanță: ${room.name} · ${slot.date} · ${slot.time}`
                    : `🔧 Marked under maintenance: ${room.name} · ${slot.date} · ${slot.time}`;
                if (typeof notify !== "undefined") notify.warning(`${room.name} · ${slot.date} · ${slot.time}`, { title: currentLang === "ro" ? "Sală în mentenanță" : "Room under maintenance" });
                if (feedbackEl) {
                    feedbackEl.dataset.state = "success";
                    feedbackEl.textContent = msgMent;
                }
            } else {
                const url = `${API_URL}/rooms/${encodeURIComponent(room.id)}/maintenance?start_time=${encodeURIComponent(slot.startTime)}&end_time=${encodeURIComponent(slot.endTime)}`;
                const res = await fetch(url, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
                });
                if (!res.ok) throw new Error("Nu s-a putut scoate din mentenanță.");
                seteazaStareCard(btn, bookBtn, "free");
                if (feedbackEl) {
                    feedbackEl.dataset.state = "success";
                    feedbackEl.textContent = currentLang === "ro"
                        ? `✓ Scoasă din mentenanță: ${room.name} · ${slot.date} · ${slot.time}`
                        : `✓ Removed from maintenance: ${room.name} · ${slot.date} · ${slot.time}`;
                }
            }

            if (typeof actualizeazaCalendarEtaj === "function") {
                await actualizeazaCalendarEtaj(etajSelectat);
            }
            await sincronizeazaCarduriMentenanta();
        } catch (err) {
            if (feedbackEl) {
                feedbackEl.dataset.state = "error";
                feedbackEl.textContent = err.message;
            }
            await sincronizeazaCarduriMentenanta();
        } finally {
            if (btn.dataset.isBooked !== "true") btn.disabled = false;
        }
    }

    if (typeof afiseazaSali === "function") {
        const origSali = afiseazaSali;
        afiseazaSali = function (rooms) {
            origSali(rooms);
            const activeRooms = rooms.filter(r => r.active);
            const cards = document.querySelectorAll(".labs-cards-grid .lab-detail-card");
            cards.forEach((card, idx) => {
                const room = activeRooms[idx];
                if (!room) return;
                const bookBtn = card.querySelector(".booking-button");
                const feedback = card.querySelector(".booking-feedback");

                if (esteStaff()) {
                    const btnToggle = document.createElement("button");
                    btnToggle.type = "button";
                    btnToggle.className = "btn-card-action btn-maintenance-toggle";
                    btnToggle.style.cssText = "margin-top:8px;background:#D97706;color:#fff;border:none;";
                    seteazaStareCard(btnToggle, bookBtn, "free");
                    btnToggle.addEventListener("click", () => comutaMentenantaInterval(room, btnToggle, bookBtn, feedback));
                    card.insertBefore(btnToggle, feedback);
                }
            });
            Promise.resolve(sincronizeazaCarduriMentenanta()).then(() => {
                if (typeof window.aplicaFiltruDoarDisponibile === "function") window.aplicaFiltruDoarDisponibile();
            });
        };
        window.afiseazaSali = afiseazaSali;
    }

    for (const id of ["filter-date", "filter-time"]) {
        document.getElementById(id)?.addEventListener("change", async () => {
            await sincronizeazaCarduriMentenanta();
            if (typeof window.aplicaFiltruDoarDisponibile === "function") window.aplicaFiltruDoarDisponibile();
        });
    }

    // Coloreaza in galben (Mentenanta) in calendar doar orele aflate in tabela `mentenanta`
    if (typeof actualizeazaCalendarEtaj === "function") {
        const origCal = actualizeazaCalendarEtaj;
        actualizeazaCalendarEtaj = async function (numarEtaj = etajSelectat) {
            await origCal.apply(this, [numarEtaj]);
            if (typeof calendarViewMode !== "undefined" && calendarViewMode === "week") return;
            const selectedDate = document.getElementById("filter-date")?.value || new Date().toISOString().slice(0, 10);
            const token = localStorage.getItem("token");
            if (!token) return;
            const rows = document.querySelectorAll(".schedule-card .room-row");
            const ore = [8, 9, 10, 11, 12, 13, 14, 15];

            await Promise.all(Array.from(rows).map(async (row) => {
                const roomId = row.querySelector(".room-info strong")?.textContent?.trim();
                if (!roomId) return;
                try {
                    const res = await fetch(`${API_URL}/rooms/${encodeURIComponent(roomId)}/maintenance?date=${encodeURIComponent(selectedDate)}`, {
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    if (!res.ok) return;
                    const items = await res.json();
                    if (!Array.isArray(items) || !items.length) return;
                    const slots = row.querySelectorAll(".slot");
                    ore.forEach((ora, idx) => {
                        const sStart = new Date(dataOraBucuresti(selectedDate, `${String(ora).padStart(2, "0")}:00`)).getTime();
                        const sEnd = new Date(dataOraBucuresti(selectedDate, `${String(ora + 1).padStart(2, "0")}:00`)).getTime();
                        const hit = items.find(m => new Date(m.start_time).getTime() < sEnd && new Date(m.end_time).getTime() > sStart);
                        if (hit && slots[idx]) {
                            slots[idx].classList.remove("green", "blue", "gray");
                            slots[idx].classList.add("yellow");
                            slots[idx].textContent = "!";
                            slots[idx].title = `🔧 ${hit.reason || (currentLang === "ro" ? "Mentenanță" : "Maintenance")}`;
                        }
                    });
                } catch {}
            }));
        };
        window.actualizeazaCalendarEtaj = actualizeazaCalendarEtaj;
    }
})();


// Afiseaza in sectiunea "Dotari clare. Alegeri simple." doar cardurile salilor de pe etajul selectat
(function () {
    let toateSalileIncarcate = [];

    function etajSala(room) {
        const m = String(room.name || room.id || "").match(/([0-4])\d{2}/);
        return m ? Number(m[1]) : null;
    }

    if (typeof afiseazaSali === "function") {
        const origAfiseazaSali = afiseazaSali;
        afiseazaSali = function (rooms, _isFloorRender = false) {
            if (!_isFloorRender) {
                toateSalileIncarcate = Array.isArray(rooms) ? rooms : [];
            }
            const filtrate = toateSalileIncarcate.filter(r => etajSala(r) === Number(etajSelectat));
            return origAfiseazaSali.call(this, filtrate);
        };
        window.afiseazaSali = afiseazaSali;
    }

    if (typeof schimbaEtaj === "function") {
        const origSchimbaEtajCards = schimbaEtaj;
        schimbaEtaj = function (numarEtaj, ...rest) {
            const res = origSchimbaEtajCards.apply(this, [numarEtaj, ...rest]);
            if (toateSalileIncarcate.length && typeof afiseazaSali === "function") {
                afiseazaSali(toateSalileIncarcate, true);
            }
            return res;
        };
        window.schimbaEtaj = schimbaEtaj;
    }
})();


// Sincronizeaza contoarele X / Y libere din footer cu Data si Intervalul orar selectate
(function () {
    window.__saliOcupatePeInterval = new Set();

    async function recalculeazaSaliLibereFooter() {
        const token = localStorage.getItem("token");
        const date = document.getElementById("filter-date")?.value;
        const time = document.getElementById("filter-time")?.value;
        const ocupate = new Set();

        if (!token || !date || typeof saliPeEtaje === "undefined") {
            window.__saliOcupatePeInterval = ocupate;
            if (typeof actualizeazaSumarEtaje === "function") actualizeazaSumarEtaje();
            return;
        }

        const hasInterval = Boolean(time && time.includes("-"));
        const [start, end] = hasInterval ? time.split("-") : ["08:00", "16:00"];
        const startIso = dataOraBucuresti(date, start);
        const endIso = dataOraBucuresti(date, end);
        const toate = [0, 1, 2, 3, 4].flatMap(e => saliPeEtaje[e] || []);

        await Promise.all(toate.map(async (room) => {
            if (!room.active) {
                ocupate.add(room.id);
                return;
            }
            try {
                const res = await fetch(`${API_URL}/rooms/${encodeURIComponent(room.id)}/availability?date=${encodeURIComponent(date)}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (!res.ok) return;
                const intervals = await res.json();
                if (!Array.isArray(intervals)) return;
                if (hasInterval) {
                    if (!esteDisponibila(intervals, { startTime: startIso, endTime: endIso })) {
                        ocupate.add(room.id);
                    }
                } else {
                    const totalZi = new Date(endIso).getTime() - new Date(startIso).getTime();
                    const liberZi = intervals.reduce((acc, iv) => {
                        const s = Math.max(new Date(iv.start_time).getTime(), new Date(startIso).getTime());
                        const e = Math.min(new Date(iv.end_time).getTime(), new Date(endIso).getTime());
                        return acc + Math.max(0, e - s);
                    }, 0);
                    if (liberZi < totalZi - 60000) {
                        ocupate.add(room.id);
                    }
                }
            } catch {}
        }));

        window.__saliOcupatePeInterval = ocupate;
        if (typeof actualizeazaSumarEtaje === "function") actualizeazaSumarEtaje();
    }

    if (typeof actualizeazaCalendarEtaj === "function") {
        const origCal = actualizeazaCalendarEtaj;
        actualizeazaCalendarEtaj = async function (numarEtaj = etajSelectat) {
            await origCal.apply(this, [numarEtaj]);
            await recalculeazaSaliLibereFooter();
        };
        window.actualizeazaCalendarEtaj = actualizeazaCalendarEtaj;
    }

    for (const id of ["filter-date", "filter-time"]) {
        document.getElementById(id)?.addEventListener("change", () => recalculeazaSaliLibereFooter());
    }
})();


// ============================================================================
// LAVIVA-74: Modul separat "Program personalizat" (noapte, weekend, durata libera)
// ============================================================================
(function () {
    function esteWeekend(dateStr) {
        if (!dateStr) return false;
        const day = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
        return day === 0 || day === 6;
    }

    function esteNoapte(startStr, endStr) {
        if (!startStr || !endStr) return false;
        const sH = parseInt(startStr.split(":")[0], 10);
        const eH = parseInt(endStr.split(":")[0], 10);
        return sH >= 20 || sH < 6 || eH > 20 || eH <= 6 || endStr <= startStr;
    }

    function calculeazaDurataMinute(startStr, endStr) {
        if (!startStr || !endStr) return 0;
        const [sH, sM] = startStr.split(":").map(Number);
        const [eH, eM] = endStr.split(":").map(Number);
        let diff = (eH * 60 + eM) - (sH * 60 + sM);
        if (diff <= 0) diff += 24 * 60;
        return diff;
    }

    function formateazaDurata(mins) {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        if (currentLang === "ro") {
            return m ? `${h} ore ${m} min` : `${h} ${h === 1 ? "oră" : "ore"}`;
        }
        return m ? `${h}h ${m}m` : `${h} ${h === 1 ? "hour" : "hours"}`;
    }

    function initProgramPersonalizat() {
        const role = (localStorage.getItem("userRole") || "student").toLowerCase();
        if (role === "student") return;

        const filterTags = document.querySelector(".filter-tags");
        const filterSelect = document.getElementById("filter-time");
        const mainDateInput = document.getElementById("filter-date");
        if (!filterTags || !filterSelect || !mainDateInput || document.getElementById("btn-custom-schedule")) return;

        // 1. Buton toggle in bara de tag-uri de sub filtre
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.id = "btn-custom-schedule";
        toggleBtn.className = "tag-link";
        toggleBtn.style.cssText = "cursor:pointer; border:1px solid var(--primary-blue, #2563EB); background:transparent; color:var(--primary-blue, #2563EB); font-weight:500; border-radius:999px; padding:4px 12px;";
        filterTags.appendChild(toggleBtn);

        // 2. Panou dedicat "Program personalizat"
        const panel = document.createElement("div");
        panel.id = "custom-schedule-panel";
        panel.hidden = true;
        panel.style.cssText = "margin-top:14px; padding:16px 18px; border:1px solid var(--border-color, #CBD5E1); border-radius:12px; background:var(--card-bg, rgba(37,99,235,0.04)); display:none; flex-wrap:wrap; gap:14px; align-items:flex-end;";
        panel.innerHTML = `
            <div style="flex:1 1 100%; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <strong id="cs-title" style="font-size:14px;"></strong>
                <span id="cs-badge" style="font-size:12px; font-weight:600; color:#2563EB;"></span>
            </div>
            <div class="filter-group" style="min-width:160px; margin:0;">
                <label id="cs-lbl-date" for="cs-date"></label>
                <input type="date" id="cs-date" class="filter-input-real">
            </div>
            <div class="filter-group" style="min-width:130px; margin:0;">
                <label id="cs-lbl-start" for="cs-start"></label>
                <input type="time" id="cs-start" class="filter-input-real" value="20:00">
            </div>
            <div class="filter-group" style="min-width:130px; margin:0;">
                <label id="cs-lbl-end" for="cs-end"></label>
                <input type="time" id="cs-end" class="filter-input-real" value="23:00">
            </div>
            <button type="button" id="cs-apply-btn" class="btn-search" style="padding:10px 18px; height:42px;"></button>
        `;
        filterTags.insertAdjacentElement("afterend", panel);

        const csDate = panel.querySelector("#cs-date");
        const csStart = panel.querySelector("#cs-start");
        const csEnd = panel.querySelector("#cs-end");
        const csBadge = panel.querySelector("#cs-badge");
        const csApply = panel.querySelector("#cs-apply-btn");

        function actualizeazaTexte() {
            const ro = currentLang === "ro";
            const deschis = !panel.hidden;
            toggleBtn.textContent = deschis
                ? (ro ? "✕ Închide program personalizat" : "✕ Close custom schedule")
                : (ro ? "🕒 Program personalizat (noapte / weekend)" : "🕒 Custom schedule (night / weekend)");
            panel.querySelector("#cs-title").textContent = ro
                ? "Program personalizat — alege orice dată (inclusiv weekend) și orice interval orar"
                : "Custom schedule — choose any date (including weekend) and any time range";
            panel.querySelector("#cs-lbl-date").textContent = ro ? "Data (Luni – Duminică)" : "Date (Mon – Sun)";
            panel.querySelector("#cs-lbl-start").textContent = ro ? "Ora început" : "Start time";
            panel.querySelector("#cs-lbl-end").textContent = ro ? "Ora sfârșit" : "End time";
            csApply.textContent = ro ? "Aplică intervalul" : "Apply interval";
            actualizeazaBadge();
        }

        function actualizeazaBadge() {
            const ro = currentLang === "ro";
            const d = csDate.value;
            const s = csStart.value;
            const e = csEnd.value;
            if (!s || !e) {
                csBadge.textContent = "";
                return;
            }
            const mins = calculeazaDurataMinute(s, e);
            const tags = [formateazaDurata(mins)];
            if (esteWeekend(d)) tags.push("Weekend");
            if (esteNoapte(s, e)) tags.push(ro ? "Slot de noapte" : "Night slot");
            if (e <= s) tags.push(ro ? "+1 zi (peste miezul nopții)" : "+1 day (overnight)");
            csBadge.textContent = tags.join(" · ");
        }

        function aplicaInFiltre(deschideRezultate = false) {
            const d = csDate.value;
            const s = csStart.value;
            const e = csEnd.value;
            if (!d || !s || !e) return;

            mainDateInput.value = d;
            mainDateInput.dispatchEvent(new Event("change"));

            const val = `${s}-${e}`;
            let opt = filterSelect.querySelector('option[data-custom="1"]');
            if (!opt) {
                opt = document.createElement("option");
                opt.dataset.custom = "1";
                filterSelect.appendChild(opt);
            }
            opt.value = val;
            opt.textContent = `${s} – ${e}${e <= s ? " (+1)" : ""}`;
            filterSelect.value = val;
            filterSelect.dispatchEvent(new Event("change"));
            actualizeazaBadge();

            if (deschideRezultate && typeof cautaLaboratoare === "function") {
                cautaLaboratoare();
            }
        }

        toggleBtn.addEventListener("click", () => {
            const seDeschide = panel.hidden;
            panel.hidden = !seDeschide;
            panel.style.display = seDeschide ? "flex" : "none";
            if (seDeschide) {
                csDate.value = mainDateInput.value || new Date().toISOString().slice(0, 10);
                aplicaInFiltre(false);
            } else {
                const opt = filterSelect.querySelector('option[data-custom="1"]');
                if (opt) opt.remove();
                filterSelect.value = "";
                filterSelect.dispatchEvent(new Event("change"));
            }
            actualizeazaTexte();
        });

        [csDate, csStart, csEnd].forEach(el => {
            el.addEventListener("change", () => aplicaInFiltre(false));
            el.addEventListener("input", () => actualizeazaBadge());
        });

        csApply.addEventListener("click", () => aplicaInFiltre(true));

        document.getElementById("lang-ro")?.addEventListener("click", () => setTimeout(actualizeazaTexte, 0));
        document.getElementById("lang-en")?.addEventListener("click", () => setTimeout(actualizeazaTexte, 0));

        actualizeazaTexte();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initProgramPersonalizat);
    } else {
        initProgramPersonalizat();
    }
})();


// ============================================================================
// Panou "Sali in mentenanta" pentru profesori (vizualizare motive + eliminare)
// ============================================================================
(function () {
    function formatIntervalRo(startIso, endIso) {
        const s = new Date(startIso);
        const e = new Date(endIso);
        const locale = currentLang === "ro" ? "ro-RO" : "en-GB";
        const dStr = s.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Bucharest" });
        const t1 = s.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Bucharest" });
        const t2 = e.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Bucharest" });
        return `${dStr} · ${t1} – ${t2}`;
    }

    function initListaMentenanta() {
        const role = (localStorage.getItem("userRole") || "").toLowerCase();
        if (!["profesor", "admin", "cadru_didactic"].includes(role)) return;

        const filterTags = document.querySelector(".filter-tags");
        if (!filterTags || document.getElementById("btn-maint-overview")) return;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "btn-maint-overview";
        btn.className = "tag-link";
        btn.style.cssText = "cursor:pointer; border:1px solid #D97706; background:transparent; color:#D97706; font-weight:500; border-radius:999px; padding:4px 12px;";
        filterTags.appendChild(btn);

        const panel = document.createElement("div");
        panel.id = "maint-overview-panel";
        panel.hidden = true;
        panel.style.cssText = "margin-top:14px; padding:16px 18px; border:1px solid #F59E0B; border-radius:12px; background:var(--card-bg, rgba(217,119,6,0.04)); display:none; flex-direction:column; gap:10px;";
        const customPanel = document.getElementById("custom-schedule-panel");
        (customPanel || filterTags).insertAdjacentElement("afterend", panel);

        function updateBtnLabel() {
            const ro = currentLang === "ro";
            btn.textContent = !panel.hidden
                ? (ro ? "✕ Închide lista mentenanță" : "✕ Close maintenance list")
                : (ro ? "🔧 Săli în mentenanță" : "🔧 Rooms under maintenance");
        }

        async function incarcaListaMentenanta() {
            const ro = currentLang === "ro";
            const token = localStorage.getItem("token");
            panel.innerHTML = `<div style="font-size:14px;opacity:0.8;">${ro ? "Se încarcă sălile în mentenanță..." : "Loading rooms under maintenance..."}</div>`;
            try {
                const res = await fetch(`${API_URL}/maintenance`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const items = res.ok ? await res.json() : [];
                if (!items.length) {
                    panel.innerHTML = `<div style="font-size:14px;font-weight:500;">${ro ? "✓ Nicio sală nu este marcată în mentenanță în acest moment." : "✓ No rooms are currently marked under maintenance."}</div>`;
                    return;
                }
                panel.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong style="font-size:14px;">🔧 ${ro ? `Săli în mentenanță (${items.length})` : `Rooms under maintenance (${items.length})`}</strong>
                    </div>
                    <div id="maint-items-list" style="display:flex;flex-direction:column;gap:8px;"></div>
                `;
                const listEl = panel.querySelector("#maint-items-list");
                items.forEach(item => {
                    if (!document.getElementById("maint-overview-dark-css")) {
                        const st = document.createElement("style");
                        st.id = "maint-overview-dark-css";
                        st.textContent = `
                            #maint-overview-panel .maint-item-row {
                                display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
                                gap: 10px; padding: 10px 14px; border-radius: 10px;
                                border: 1px solid #E2E8F0; background: #FFFFFF; color: #0F172A;
                            }
                            #maint-overview-panel .maint-item-row .maint-item-reason {
                                font-size: 13px; color: #B45309; font-weight: 500; margin-top: 2px;
                            }
                            body.dark-mode #maint-overview-panel .maint-item-row,
                            [data-theme="dark"] #maint-overview-panel .maint-item-row {
                                border-color: #334155; background: #0F172A; color: #F1F5F9;
                            }
                            body.dark-mode #maint-overview-panel .maint-item-row .maint-item-reason,
                            [data-theme="dark"] #maint-overview-panel .maint-item-row .maint-item-reason {
                                color: #FBBF24;
                            }
                        `;
                        document.head.appendChild(st);
                    }
                    const row = document.createElement("div");
                    row.className = "maint-item-row";
                    row.innerHTML = `
                        <div>
                            <strong>${item.room_id}</strong> · <span style="font-size:13px;opacity:0.85;">${formatIntervalRo(item.start_time, item.end_time)}</span>
                            <div class="maint-item-reason">${ro ? "Motiv" : "Reason"}: ${item.reason}</div>
                        </div>
                        <button type="button" class="btn-remove-maint-item" style="padding:7px 14px;border-radius:8px;border:none;background:#64748B;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;">
                            ${ro ? "✓ Scoate din mentenanță" : "✓ End maintenance"}
                        </button>
                    `;
                    row.querySelector(".btn-remove-maint-item").onclick = async (e) => {
                        const b = e.currentTarget;
                        b.disabled = true;
                        try {
                            const delUrl = `${API_URL}/rooms/${encodeURIComponent(item.room_id)}/maintenance?start_time=${encodeURIComponent(item.start_time)}&end_time=${encodeURIComponent(item.end_time)}`;
                            const delRes = await fetch(delUrl, {
                                method: "DELETE",
                                headers: { "Authorization": `Bearer ${token}` }
                            });
                            if (!delRes.ok) throw new Error("Eroare la scoaterea din mentenanță.");
                            if (typeof notify !== "undefined") notify.success(`${item.room_id}`, { title: ro ? "Scoasă din mentenanță" : "Removed from maintenance" });
                            await incarcaListaMentenanta();
                            if (typeof actualizeazaCalendarEtaj === "function") await actualizeazaCalendarEtaj(etajSelectat);
                        } catch (err) {
                            if (typeof notify !== "undefined") notify.error(err.message);
                            b.disabled = false;
                        }
                    };
                    listEl.appendChild(row);
                });
            } catch {
                panel.innerHTML = `<div style="color:#DC2626;font-size:14px;">${ro ? "Nu s-a putut încărca lista de mentenanță." : "Could not load maintenance list."}</div>`;
            }
        }

        btn.addEventListener("click", async () => {
            const open = panel.hidden;
            panel.hidden = !open;
            panel.style.display = open ? "flex" : "none";
            updateBtnLabel();
            if (open) await incarcaListaMentenanta();
        });

        window.reincarcaListaMentenanta = () => { if (!panel.hidden) incarcaListaMentenanta(); };
        document.getElementById("lang-ro")?.addEventListener("click", () => setTimeout(() => { updateBtnLabel(); if (!panel.hidden) incarcaListaMentenanta(); }, 0));
        document.getElementById("lang-en")?.addEventListener("click", () => setTimeout(() => { updateBtnLabel(); if (!panel.hidden) incarcaListaMentenanta(); }, 0));
        updateBtnLabel();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initListaMentenanta);
    } else {
        initListaMentenanta();
    }
})();


// ============================================================================
// Filtru real pentru checkbox-ul "#check-disponibil" (Doar sali disponibile)
// ============================================================================
(function () {
    function aplicaFiltruDoarDisponibile() {
        const chk = document.getElementById("check-disponibil");
        const grid = document.querySelector(".labs-cards-grid");
        if (!chk || !grid) return;

        const doarLibere = chk.checked;
        const cards = Array.from(grid.querySelectorAll(".lab-detail-card"));
        const hiddenRooms = new Set();
        let vizibile = 0;

        cards.forEach(card => {
            const bookBtn = card.querySelector(".booking-button");
            const maintBtn = card.querySelector(".btn-maintenance-toggle");
            const esteIndisponibila = Boolean(
                (bookBtn && bookBtn.disabled && bookBtn.dataset.unavailableSlot) ||
                (maintBtn && maintBtn.dataset.inMaintenance === "true") ||
                card.querySelector(".maint-reason-badge")
            );

            const roomName = card.querySelector("h3")?.textContent?.trim();
            if (doarLibere && esteIndisponibila) {
                card.style.display = "none";
                if (roomName) hiddenRooms.add(roomName);
            } else {
                card.style.display = "";
                vizibile++;
            }
        });

        let emptyNotice = document.getElementById("no-available-rooms-notice");
        if (doarLibere && cards.length > 0 && vizibile === 0) {
            if (!emptyNotice) {
                emptyNotice = document.createElement("div");
                emptyNotice.id = "no-available-rooms-notice";
                emptyNotice.style.cssText = "grid-column:1/-1;padding:18px;border-radius:12px;border:1px dashed #94A3B8;text-align:center;font-size:14px;opacity:0.85;";
                grid.appendChild(emptyNotice);
            }
            emptyNotice.textContent = currentLang === "ro"
                ? "Nicio sală disponibilă pe acest etaj în intervalul selectat. Debifează «Doar săli disponibile» pentru a vedea și sălile ocupate sau în mentenanță."
                : "No available rooms on this floor for the selected slot. Uncheck «Only available rooms» to also view occupied or maintenance rooms.";
            emptyNotice.style.display = "block";
        } else if (emptyNotice) {
            emptyNotice.style.display = "none";
        }

        document.querySelectorAll(".schedule-table tbody tr, .schedule-row, [data-room-row]").forEach(row => {
            const firstCell = row.querySelector("td strong, .room-name, td:first-child");
            const rName = firstCell?.textContent?.trim().split(/\s+/)[0];
            if (rName) {
                row.style.display = (doarLibere && hiddenRooms.has(rName)) ? "none" : "";
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        const chk = document.getElementById("check-disponibil");
        if (chk) {
            chk.addEventListener("change", aplicaFiltruDoarDisponibile);
        }
        window.aplicaFiltruDoarDisponibile = aplicaFiltruDoarDisponibile;
        document.getElementById("custom-apply-btn")?.addEventListener("click", () => {
            setTimeout(aplicaFiltruDoarDisponibile, 350);
        });
        setTimeout(aplicaFiltruDoarDisponibile, 250);
    });
})();
