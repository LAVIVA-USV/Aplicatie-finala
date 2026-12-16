(function () {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    function applySavedTheme() {
        const saved = localStorage.getItem('theme') || localStorage.getItem('darkMode');
        const isDark = saved === 'dark' || saved === 'true';
        document.body.classList.toggle('dark-mode', isDark);
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) btn.textContent = isDark ? '☀️' : '🌙';
    }

    applySavedTheme();

    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
        const nextDark = !document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        localStorage.setItem('darkMode', String(nextDark));
        applySavedTheme();
    });

    const dateInput = document.getElementById('dash-date');
    const startInput = document.getElementById('dash-start');
    const endInput = document.getElementById('dash-end');
    const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (dateInput) dateInput.value = localToday;

    let isRealtimeMode = true;
    let lastOccupancyData = null;

    async function loadOccupancy() {
        const params = new URLSearchParams();
        if (!isRealtimeMode && dateInput && dateInput.value) {
            params.set('date', dateInput.value);
            if (startInput && endInput && startInput.value && endInput.value && endInput.value > startInput.value) {
                params.set('start_time', `${dateInput.value}T${startInput.value}:00+02:00`);
                params.set('end_time', `${dateInput.value}T${endInput.value}:00+02:00`);
            }
        }

        const qs = params.toString();
        const url = qs ? `/admin/occupancy?${qs}` : '/admin/occupancy';
        const res = await fetch(url, {
            headers: { Authorization: 'Bearer ' + token }
        });

        if (res.status === 401 || res.status === 403) {
            alert('Acces permis doar pentru profesori / administratori.');
            window.location.href = 'index.html';
            return;
        }
        if (!res.ok) return;

        const data = await res.json();
        lastOccupancyData = data;
        const winLabel = document.getElementById('dash-window-label');
        if (winLabel && data.window) {
            const modeTag = isRealtimeMode ? 'Timp real' : 'Filtru selectat';
            winLabel.textContent = `[${modeTag}] Interval analizat: ${data.window.start} -> ${data.window.end} (utilizare zilnică raportată la programul 08:00–16:00)`;
        }

        const s = data.summary || {};
        const kpisEl = document.getElementById('dash-kpis');
        if (kpisEl) {
            kpisEl.innerHTML = `
                <div class="dash-kpi-card">
                    <div style="font-size:12px;opacity:0.75;">Grad ocupare Corp C</div>
                    <div class="dash-kpi-value" style="color:#2563eb;">${s.occupancy_percent ?? 0}%</div>
                    <div style="font-size:12px;opacity:0.75;">${(s.occupied_now || 0) + (s.maintenance_now || 0)} din ${s.total_rooms || 0} săli indisponibile</div>
                </div>
                <div class="dash-kpi-card">
                    <div style="font-size:12px;opacity:0.75;">Săli disponibile</div>
                    <div class="dash-kpi-value" style="color:#16a34a;">${s.available_now ?? 0}</div>
                    <div style="font-size:12px;opacity:0.75;">Pregătite pentru rezervare</div>
                </div>
                <div class="dash-kpi-card">
                    <div style="font-size:12px;opacity:0.75;">Ocupate / Mentenanță</div>
                    <div class="dash-kpi-value" style="color:#d97706;">${s.occupied_now ?? 0} / ${s.maintenance_now ?? 0}</div>
                    <div style="font-size:12px;opacity:0.75;">Rezervări active / Blocaje tehnice</div>
                </div>
                <div class="dash-kpi-card">
                    <div style="font-size:12px;opacity:0.75;">Rezervări zi / În așteptare</div>
                    <div class="dash-kpi-value" style="color:#7c3aed;">${s.day_bookings_count ?? 0} / ${s.pending_requests_count ?? 0}</div>
                    <div style="font-size:12px;opacity:0.75;">Confirmate în zi / Cereri de aprobat</div>
                </div>
            `;
        }

        const floorsEl = document.getElementById('dash-floors');
        if (floorsEl && Array.isArray(data.floors)) {
            floorsEl.innerHTML = data.floors.map(fl => {
                const pct = fl.occupancy_percent || 0;
                const barColor = pct >= 80 ? '#dc2626' : (pct >= 40 ? '#d97706' : '#16a34a');
                const pills = (fl.rooms || []).map(r => {
                    const label = r.state === 'mentenanta' ? `${r.name} · mentenanță`
                                : r.state === 'ocupat' ? `${r.name} · ocupat`
                                : r.name;
                    return `<span class="dash-room-pill pill-${r.state}">${label}</span>`;
                }).join('');

                return `
                    <article class="dash-floor-card">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                            <h2 style="margin:0;font-size:18px;font-weight:700;">${fl.floor}</h2>
                            <span style="font-weight:800;font-size:16px;color:${barColor};">${pct}%</span>
                        </div>
                        <div class="dash-progress-track">
                            <div class="dash-progress-fill" style="width:${pct}%;background:${barColor};"></div>
                        </div>
                        <div style="font-size:13px;line-height:1.6;margin-bottom:10px;">
                            <div>🟢 Disponibile: <strong>${fl.available_now}</strong> / ${fl.total_rooms} (${fl.total_seats} locuri)</div>
                            <div>🔵 Ocupate: <strong>${fl.occupied_now}</strong></div>
                            <div>🟠 Mentenanță: <strong>${fl.maintenance_now}</strong></div>
                            <div>📊 Utilizare zi (08–16): <strong>${fl.daily_utilization_percent}%</strong></div>
                        </div>
                        <div style="border-top:1px solid var(--border-color, #e2e8f0);padding-top:10px;">
                            ${pills}
                        </div>
                    </article>
                `;
            }).join('');
        }
    }

    document.getElementById('dash-refresh-btn')?.addEventListener('click', () => loadOccupancy());
    document.getElementById('dash-filter-btn')?.addEventListener('click', () => {
        isRealtimeMode = false;
        loadOccupancy();
    });
    dateInput?.addEventListener('change', () => {
        isRealtimeMode = false;
        loadOccupancy();
    });
    document.getElementById('dash-now-btn')?.addEventListener('click', () => {
        isRealtimeMode = true;
        if (dateInput) dateInput.value = localToday;
        if (startInput) startInput.value = '';
        if (endInput) endInput.value = '';
        loadOccupancy();
    });


    function exportDashboardExcel() {
        if (!lastOccupancyData) return;
        const win = lastOccupancyData.window || {};
        const s = lastOccupancyData.summary || {};
        const floors = lastOccupancyData.floors || [];

        const rows = [
            ['RAPORT GRAD DE OCUPARE LABORATOARE - CORP C (USV SUCEAVA)'],
            ['Interval analizat', `${win.start || ''} -> ${win.end || ''}`],
            ['Grad ocupare global (%)', `${s.occupancy_percent ?? 0}%`],
            ['Total sali', s.total_rooms ?? 0],
            ['Sali disponibile', s.available_now ?? 0],
            ['Sali ocupate', s.occupied_now ?? 0],
            ['Sali in mentenanta', s.maintenance_now ?? 0],
            ['Rezervari confirmate in zi', s.day_bookings_count ?? 0],
            [],
            ['Etaj', 'Sala', 'Capacitate (locuri)', 'Stare interval', 'Grad ocupare etaj (%)', 'Utilizare zilnica 08-16 (%)', 'Detalii rezervari']
        ];

        floors.forEach(fl => {
            (fl.rooms || []).forEach(r => {
                const stateLabel = r.state === 'mentenanta' ? 'Mentenanta'
                                 : r.state === 'ocupat' ? 'Ocupat'
                                 : 'Disponibil';
                const bookingsInfo = (r.bookings || []).map(b => `${b.interval} (${b.user})`).join(' | ') || '-';
                rows.push([
                    fl.floor,
                    r.name,
                    r.capacity ?? 0,
                    stateLabel,
                    `${fl.occupancy_percent ?? 0}%`,
                    `${fl.daily_utilization_percent ?? 0}%`,
                    bookingsInfo
                ]);
            });
        });

        const csvContent = '\uFEFF' + rows.map(row =>
            row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';')
        ).join('\r\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const dateTag = (win.date || new Date().toISOString().slice(0, 10));
        link.href = URL.createObjectURL(blob);
        link.download = `Raport_Ocupare_CorpC_${dateTag}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function exportDashboardPDF() {
        if (!lastOccupancyData) return;
        window.print();
    }

    document.getElementById('dash-export-excel-btn')?.addEventListener('click', exportDashboardExcel);
    document.getElementById('dash-export-pdf-btn')?.addEventListener('click', exportDashboardPDF);

    loadOccupancy();
})();
