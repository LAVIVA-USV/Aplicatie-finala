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

    loadOccupancy();
})();
