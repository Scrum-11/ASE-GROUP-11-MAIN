
import { NextResponse } from "next/server";
import { registerUser } from "@/backend/authentication_authorisation/user";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const { firstName, lastName, email, password, twoFactorEnabled } = body;

        const result = await registerUser(
            firstName,
            lastName,
            email,
            password,
            twoFactorEnabled
        );

        return NextResponse.json(result, { status: 201 });
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Registration failed.";

        return NextResponse.json(
            { success: false, message },
            { status: 400 }
        );
    }
}
