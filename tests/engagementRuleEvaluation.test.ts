import {loadEnvConfig} from "@next/env"

async function main() {
    loadEnvConfig(process.cwd());
    const {evaluateEngagementRules} = await import("@/backend/reports_notifications/engagementruleevaluator")
    console.log("Testing engagement evaulation...")
    try
    {
        await evaluateEngagementRules();
        console.log("Test completed successfully")
    }
    catch(error){console.error("Test failed:",error);process.exitCode = 1;} 
}
main();