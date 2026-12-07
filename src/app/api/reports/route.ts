import { NextRequest, NextResponse } from "next/server";
import {generateReport,getLatestGroupReports} from "@/backend/reports_notifications/reportsservice"


export async function POST(request: Request) {
    try {
        const body = await request.json();
    
        const { studentId,groupId,startDate,endDate  } = body;
        if(!studentId||!groupId||!startDate||!endDate){return NextResponse.json({error:"Required field is missing"},{status:400})}
        //TEMP ID USE MARIOS LOGIN ID
        const supervisorId = 1;
        const report = await generateReport(supervisorId,Number(studentId),Number(groupId),startDate,endDate);
        return NextResponse.json({message:"Report generated successfully",report},{status:201})
    }
      catch (error) {
        console.error("Report generation error:", error);
        return NextResponse.json(
            {error:"Report generation failed"},
            { status: 500 }
        );
    }
}
export async function GET(request: NextRequest) {
    try {
        const groupId = Number(request.nextUrl.searchParams.get("groupId"))
        if (!Number.isInteger(groupId)||groupId<=0){return NextResponse.json({error:"Invalid groupId"},{status:400})}
        const supervisorId = 1//TEMP DELETE LATER WITH MARIOS AUTH
        const reports = await getLatestGroupReports(supervisorId,groupId)
        return NextResponse.json({reports},{status:200});
    }
    catch (error) {
        console.error("Report fetching error:", error);
        return NextResponse.json(
            {error:error instanceof Error?error.message:String(error)},
            { status: 500 }
        );
    }
}