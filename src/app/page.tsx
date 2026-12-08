import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";
import { connection } from "next/server";


export default async function Home() {
    await connection();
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
        <main>
            <h1>Welcome to EngageTrack 2.0</h1>
        </main>
    );
}