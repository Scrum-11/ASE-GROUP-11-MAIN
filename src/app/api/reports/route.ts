import { NextResponse } from "next/server";
import generateReport from "@/backend/reports_notifications/reportsservice"
import next from "next";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const { studentId,groupId,startDate,endDate  } = body;
        if(!studentId||!groupId||!startDate||!endDate){return NextResponse.json({error:"Required field is missing"},{status:400})}
        //TEMP ID USE MARIOS LOGIN ID
        const supervisorId = 3;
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