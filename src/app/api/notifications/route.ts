import { NextRequest, NextResponse } from "next/server";
import {createNotification,getUsersNotifications} from "@/backend/reports_notifications/notificationservice"


export async function POST(request: Request) {
    try {
        const body = await request.json();
    
        const { userId,ReportId,title,content  } = body;
        if (!Number.isInteger(userId)){return NextResponse.json({error:"Invalid userId"},{status:400})}
        if(!userId||!ReportId||!title||!content){return NextResponse.json({error:"Required field is missing"},{status:400})}
        const notification = await createNotification(userId,ReportId??null,title,content );
        return NextResponse.json({message:"Notification generated successfully",notification},{status:201})
    }
      catch (error) {
        console.error("Notification generation error:", error);
        return NextResponse.json(
            {error:"Notification generation failed"},
            { status: 500 }
        );
    }
}
export async function GET(request: NextRequest) {
    try {
        const userId = Number(request.nextUrl.searchParams.get("userId"))
        if (!Number.isInteger(userId)){return NextResponse.json({error:"Invalid userId"},{status:400})}
   
        const notifications = await getUsersNotifications(userId)
        return NextResponse.json({notifications},{status:200});
    }
    catch (error) {
        console.error("Notification fetching error:", error);
        return NextResponse.json(
            {error:error instanceof Error?error.message:String(error)},
            { status: 500 }
        );
    }
}