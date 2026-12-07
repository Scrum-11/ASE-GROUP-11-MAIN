import { NextRequest, NextResponse } from "next/server";
import {saveEngagementThreshold,getEngagementThreshold} from "@/backend/reports_notifications/engagementthresholdservice"


export async function GET(request: NextRequest) {
    try {
        const groupId = Number(request.nextUrl.searchParams.get("groupId"))
        if (!Number.isInteger(groupId)||groupId<=0){return NextResponse.json({error:"Invalid groupId"},{status:400})}
        const supervisorId = 1//TEMP DELETE LATER WITH MARIOS AUTH
        const threshold = await getEngagementThreshold(supervisorId,groupId)
        return NextResponse.json({threshold},{status:200});
    }
    catch (error) {
        console.error("Threshold fetching error:", error);
        return NextResponse.json(
            {error:error instanceof Error?error.message:String(error)},
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
    
        const {groupId,githubCommits,TrelloCards,logins,startDate,endDate  } = body;
        if(!groupId||githubCommits===undefined||TrelloCards===undefined||logins === undefined||!startDate||!endDate){return NextResponse.json({error:"Required field is missing"},{status:400})}
        //TEMP ID USE MARIOS LOGIN ID
        const supervisorId = 1;
        const threshold = await saveEngagementThreshold(supervisorId,Number(groupId),Number(githubCommits),Number(TrelloCards),Number(logins),startDate,endDate  );
        return NextResponse.json({threshold},{status:200});
    }
      catch (error) {
        console.error("Threshold generation error:", error);
        return NextResponse.json(
            {error: error instanceof Error ? error.message : String(error)},
            { status: 500 }
        );
    }
}