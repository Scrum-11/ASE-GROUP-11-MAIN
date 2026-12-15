import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";

import DashboardCard from "@/components/dashboardcard";

async function AuthenticatedHome() {
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token|| !(await checkSessions(token))) {
        redirect("/authentication/login");
    }

    const user = await checkSessions(token);

    if (!user) {
        redirect("/authentication/login");
    }

    return (
        <>
        <h1 className="hero-title h2 fw-bold  text-center">Welcome to EngageTrack 2.0</h1>
        <p className="hero-title  text-center fs-5">EngageTrack 2.0 is a web-based university project management system designed to help students and lectures monito group poject progress.</p>      
        <DashboardCard/>
        </>
    );
}

export default function Home() {
    return (
        <main className="p-4 p-md-5 w-100">
            <Suspense fallback={<p className="text-secondary">Loading...</p>}>
                <AuthenticatedHome />
            </Suspense>
            
        </main>
    );
}