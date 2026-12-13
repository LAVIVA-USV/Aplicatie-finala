if (!localStorage.getItem('token')) location.replace('login.html');

document.getElementById('password-form').addEventListener('submit', async event => {
    event.preventDefault();
    const error = document.getElementById('password-error');
    const oldPassword = document.getElementById('old-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmation = document.getElementById('confirm-password').value;
    error.textContent = '';
    if (newPassword !== confirmation || newPassword === oldPassword) {
        error.textContent = 'Confirmă aceeași parolă nouă, diferită de parola actuală.';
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
            error.textContent = 'Parola actuală este incorectă sau sesiunea a expirat. Reautentifică-te dacă eroarea persistă.';
            return;
        }
        const data = await response.json();
        if (!response.ok || !data.access_token) throw new Error(data.message || 'Parola nu a putut fi schimbată.');
        localStorage.setItem('token', data.access_token);
        location.replace('./#search');
    } catch (failure) {
        error.textContent = failure.message || 'Conexiunea nu este disponibilă.';
    } finally {
        button.disabled = false;
    }
});
