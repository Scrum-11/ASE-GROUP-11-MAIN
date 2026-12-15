import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {deleteSession} from "@/backend/authentication_authorisation/session";

export async function POST(){
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;
    if(token){
        await deleteSession(token);
    }

    const response = NextResponse.json({
        success: true,
        message: "Logged out successfully."
    });

    response.cookies.delete("sessionToken");

    return response;
}