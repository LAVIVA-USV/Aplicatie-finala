if (!localStorage.getItem('token')) location.replace('login.html');

document.getElementById('password-form').addEventListener('submit', async event => {
    event.preventDefault();
    const error = document.getElementById('password-error');
    const oldPassword = document.getElementById('old-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmation = document.getElementById('confirm-password').value;
    error.textContent = '';
    const fail = (message, fields = []) => {
        error.textContent = message;
        for (const id of ['old-password', 'new-password', 'confirm-password']) {
            const el = document.getElementById(id);
            if (fields.includes(id)) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
        }
        notify.error(message, { title: 'Parola nu a fost schimbată' });
    };
    if (newPassword !== confirmation || newPassword === oldPassword) {
        fail('Confirmă aceeași parolă nouă, diferită de parola actuală.', ['new-password', 'confirm-password']);
        return;
    }
    const button = event.submitter;
    button.disabled = true;
    try {
        const response = await fetch('/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
            body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
        });
        if (response.status === 401) {
            fail('Parola actuală este incorectă sau sesiunea a expirat. Reautentifică-te dacă eroarea persistă.', ['old-password']);
            return;
        }
        const data = await response.json();
        if (!response.ok || !data.access_token) throw new Error(data.message || 'Parola nu a putut fi schimbată.');
        localStorage.setItem('token', data.access_token);
        location.replace('./#search');
    } catch (failure) {
        fail(failure.message || 'Conexiunea nu este disponibilă.');
    } finally {
        button.disabled = false;
    }
});