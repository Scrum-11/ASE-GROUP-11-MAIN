"use client";

export default function LogoutButton() {

    async function handleLogout() {
        try{
            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });
            
            if (response.ok) {
                window.location.href = "/authentication/login";
            }
        }catch(error){
            console.error("Logout error: ", error)
        }

    }

    return (
        <button onClick={handleLogout} className="btn btn-danger">
            Logout
        </button>
    );

}