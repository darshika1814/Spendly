//const BASE_URL = "http://127.0.0.1:8000";
const BASE_URL = "https://spendly-gdr2.onrender.com";

function getToken() {
    return localStorage.getItem("token");
}

function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${getToken()}`
    };
}