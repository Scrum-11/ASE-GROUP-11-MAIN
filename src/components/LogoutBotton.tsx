"use client";

export default function LogoutButton() {

    async function handleLogout() {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
        });
        
        if (response.ok) {
            window.location.href = "/authentication/login";
        }
    }

    return (
        <button onClick={handleLogout} className="btn btn-danger">
            Logout
        </button>
    );

}