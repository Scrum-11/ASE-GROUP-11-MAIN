import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";

async function AuthenticatedHome() {
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token) {
        redirect("/authentication/login");
    }

    const user = await checkSessions(token);

    if (!user) {
        redirect("/authentication/login");
    }

    return (
        <h1 className="h2 fw-bold text-white">Welcome to EngageTrack 2.0</h1>
    );
}

export default function Home() {
    return (
        <main className="p-4 p-md-5">
            <Suspense fallback={<p className="text-secondary">Loading...</p>}>
                <AuthenticatedHome />
            </Suspense>
        </main>
    );
}