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
        auth_error_unavailable: "Autentificarea nu este disponibilă momentan. Încearcă din nou.",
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
        legend_gray: "Acces restricționat",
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
        auth_error_unavailable: "Login is temporarily unavailable. Please try again.",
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
        legend_gray: "Restricted access",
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

// Datele statice de rezervă pentru etaje și săli
const dateEtaje = {
    1: [
        { cod: "C101", status: "gray", text: "Restricționat" },
        { cod: "C102", status: "gray", text: "Restricționat" },
        { cod: "C103", status: "gray", text: "Restricționat" },
        { cod: "C104", status: "gray", text: "Restricționat" }
    ],
    2: [
        { cod: "C201", status: "green", text: "Disponibil" },
        { cod: "C202", status: "blue", text: "Disponibil" },
        { cod: "C203", status: "blue-dark", text: "Ocupat" },
        { cod: "C204", status: "yellow", text: "Mentenanță" }
    ],
    3: [
        { cod: "C301", status: "green", text: "Disponibil" },
        { cod: "C302", status: "green", text: "Disponibil" },
        { cod: "C303", status: "blue", text: "Ocupat" },
        { cod: "C304", status: "green", text: "Disponibil" }
    ],
    4: [
        { cod: "C401", status: "gray", text: "Restricționat" },
        { cod: "C402", status: "gray", text: "Restricționat" },
        { cod: "C403", status: "gray", text: "Restricționat" },
        { cod: "C404", status: "gray", text: "Restricționat" }
    ]
};

let currentLang = "ro";

document.addEventListener("DOMContentLoaded", () => {
    console.log("Aplicația a pornit cu succes.");
    inregistreazaEvenimente();
    if (document.querySelector(".labs-cards-grid")) incarcaSaliDinBackend();
});

/**
 * Înregistrează ascultătorii de evenimente pentru elementele din pagină.
 */
function inregistreazaEvenimente() {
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

    for (const id of ['filter-date', 'filter-time']) {
        document.getElementById(id)?.addEventListener('change', () => {
            actualizeazaButoaneRezervare();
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
 * Schimbă limba interfeței între română și engleză.
 * @param {string} lang - Codul limbii ("ro" sau "en").
 */
function schimbaLimba(lang) {
    currentLang = lang;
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
}

/**
 * Schimbă etajul activ și actualizează afișarea sălilor.
 * @param {number} numarEtaj - Numărul etajului (1-4).
 */
function schimbaEtaj(numarEtaj) {
    const etajTabs = document.querySelectorAll(".floor-tab");
    etajTabs.forEach((tab, index) => {
        if (index + 1 === numarEtaj) {
            tab.classList.add("active");
        } else {
            tab.classList.remove("active");
        }
    });

    const floorLabel = document.querySelector(".floor-subhead span");
    if (floorLabel) {
        floorLabel.innerText = `ETAJ 0${numarEtaj}`;
    }

    const roomsGrid = document.querySelector(".floor-rooms-grid");
    if (roomsGrid && dateEtaje[numarEtaj]) {
        roomsGrid.innerHTML = "";
        
        dateEtaje[numarEtaj].forEach(sali => {
            const roomDiv = document.createElement("div");
            roomDiv.className = `mini-room-box ${sali.status}`;
            roomDiv.innerHTML = `
                <strong>${sali.cod}</strong>
                <span>${sali.text}</span>
            `;
            roomsGrid.appendChild(roomDiv);
        });
    }

    const rolCurent = localStorage.getItem("userRole") || "student";
    if ((numarEtaj === 1 || numarEtaj === 4) && rolCurent === "student") {
        alert(currentLang === "ro" 
            ? "Atenție: Etajele 1 și 4 necesită autorizare specială!" 
            : "Warning: Floors 1 and 4 require special authorization!");
    }
}

/**
 * Prelucrează căutarea laboratoarelor în funcție de filtrele selectate.
 */
function cautaLaboratoare() {
    const dataSelectata = document.getElementById("filter-date")?.value;
    const intervalSelectat = document.getElementById("filter-time")?.value;

    if (!dataSelectata || !intervalSelectat) {
        alert(currentLang === "ro" ? "Te rugăm să selectezi data și intervalul orar!" : "Please select the date and time interval!");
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
    if (key) {
        message.dataset.i18n = key;
        message.textContent = translations[currentLang][key];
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
            body: JSON.stringify({ email: email, password: pass })
        });

        if ([400, 401, 403].includes(response.status)) {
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
    alert(currentLang === "ro" 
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
    } catch (error) {
        const grid = document.querySelector(".labs-cards-grid");
        grid.textContent = currentLang === "ro"
            ? "Sălile nu au putut fi încărcate. Încearcă din nou căutarea."
            : "Rooms could not be loaded. Please search again.";
    }
}

function afiseazaSali(rooms) {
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
        const button = document.createElement('button');
        button.className = 'btn-card-action secondary';
        button.textContent = currentLang === 'ro' ? 'Vezi disponibilitatea' : 'Check availability';
        const availability = document.createElement('p');
        availability.className = 'room-availability';
        availability.setAttribute('role', 'status');
        button.addEventListener('click', async () => {
            let slot;
            availability.dataset.state = 'error';
            try {
                slot = intervalRezervareSelectat();
            } catch (error) {
                availability.textContent = error.message;
                return;
            }
            button.disabled = true;
            availability.dataset.state = 'pending';
            availability.textContent = currentLang === 'ro' ? 'Se verifică disponibilitatea…' : 'Checking availability…';
            const selectedKey = () => `${document.getElementById('filter-date').value}|${document.getElementById('filter-time').value}`;
            try {
                const response = await fetch(`${API_URL}/rooms/${encodeURIComponent(room.id)}/availability?date=${encodeURIComponent(slot.date)}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('userRole');
                    location.replace('login.html');
                    return;
                }
                const data = await response.json();
                if (!response.ok) throw new Error(data.message);
                if (selectedKey() !== slot.key) return;
                const available = esteDisponibila(data, slot);
                availability.dataset.state = available ? 'available' : 'unavailable';
                availability.textContent = descrieDisponibilitatea(available, slot);
            } catch (error) {
                if (selectedKey() !== slot.key) return;
                availability.dataset.state = 'error';
                availability.textContent = currentLang === 'ro'
                    ? 'Disponibilitatea nu a putut fi verificată. Încearcă din nou.'
                    : 'Availability could not be checked. Please try again.';
            } finally {
                button.disabled = false;
            }
        });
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
        card.append(title, info, equipment, button, bookingButton, bookingFeedback, availability);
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
    const endTime = dataOraBucuresti(date, end);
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
        && booking.database_status === 'confirmata'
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
        feedback.dataset.state = 'success';
        feedback.textContent = `${translations[currentLang].booking_confirmed} #${booking.id} · ${room.name} · ${slot.date} · ${slot.time}`;
    } catch (error) {
        feedback.dataset.state = 'error';
        feedback.textContent = error.message || translations[currentLang].booking_failed;
    } finally {
        button.dataset.pending = 'false';
        actualizeazaButoaneRezervare();
    }
}
