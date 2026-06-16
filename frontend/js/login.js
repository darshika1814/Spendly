async function loginUser() {

    const btn = document.getElementById("submitBtn");
    const box = document.getElementById("responseBox");
    box.className = "response-box";
    box.innerHTML = "";
    const payload = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    for (const v of Object.values(payload)) {
        if (!v) {
            box.className = "response-box error";
            box.innerHTML =
                "<strong>❌ Missing Field</strong>";
            return;
        }
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>Logging in...';

    try {

        const res = await fetch(`${BASE_URL}/login`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        let data;
        try {
            data = await res.json();
        } catch {
            data = {};
        }

        if (res.ok) {

            localStorage.setItem("token", data.access_token);
            box.className = "response-box success";
            box.innerHTML =
                "<strong>✅ Login Successful!</strong><br>Redirecting to dashboard...";

            resetLogin();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1500);

        } else {

            let errMsg = "";
            if (res.status === 422 && data.detail && Array.isArray(data.detail)) {

                errMsg = data.detail
                    .map(e => {
                        const field = e.loc[e.loc.length - 1];
                        return `• <strong>${field}</strong>: ${e.msg}`;
                    })
                    .join("<br>");

            } else {
                errMsg =data.detail || "Invalid credentials";
            }

            box.className = "response-box error";
            box.innerHTML = `<strong>❌ Error</strong><br>${errMsg}`;
        }

    } catch (error) {

        console.error(error);
        box.className = "response-box error";
        box.innerHTML = "<strong>❌ Server Connection Failed</strong>";

    } finally {
        btn.disabled = false;
        btn.innerHTML = "Log In";
    }
}


function resetLogin() {
    ['email', 'password'].forEach(id => {
        document.getElementById(id).value = '';
    });
}
