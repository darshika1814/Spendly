async function createAccount() {
    const btn = document.getElementById('submitBtn');
    const box = document.getElementById('responseBox');
    box.className = 'response-box';
    box.innerHTML = '';

    const password = document.getElementById('password').value;
    const confirm_password = document.getElementById('confirmPassword').value;

    if (password !== confirm_password) {
        box.className = 'response-box error';
        box.innerHTML = '<strong>❌ Password Mismatch</strong>';
        return;
    }

    const payload = {
        user_name: document.getElementById('username').value.trim(),
        email: document.getElementById('email').value.trim(),
        password
    };

    for (const v of Object.entries(payload)) {
        if (!v) {
            box.className = 'response-box error';
            box.innerHTML = '<strong>❌ Missing Field</strong>';
            return;
        }
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>Creating...';

    try {
        const res = await fetch( `${BASE_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json'},
                body: JSON.stringify(payload)
            }
        );

        let data;
        try {
            data = await res.json();
        } catch {
            data = {};
        }

        if (res.ok) {
            box.className = 'response-box success';
            box.innerHTML = '<strong>✅ Account Created Successfully!</strong><br>Redirecting to login...';
            resetRegister();
            setTimeout(() => {window.location.href = "login.html";}, 2000);
        } else {
            let errMsg = '';
            if ( res.status === 422 && data.detail && Array.isArray(data.detail)) {
                errMsg = data.detail.map(e => {
                    const field = e.loc[e.loc.length - 1];
                    return `• <strong>${field}</strong>: ${e.msg}`;
                }).join('<br>');

            } else {
                errMsg = data.detail || 'Something went wrong';
            }

            box.className = 'response-box error';
            box.innerHTML = `<strong>❌ Error</strong><br>${errMsg}`;
        }

    } catch (error) {
        console.log(error);
        box.className = 'response-box error';
        box.innerHTML = '<strong>❌ Server Connection Failed</strong>';

    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Create Account';
    }
}


function resetRegister() {
    [ 'username', 'email', 'password', 'confirmPassword'].forEach(id => {
        document.getElementById(id).value = '';
    });
}
