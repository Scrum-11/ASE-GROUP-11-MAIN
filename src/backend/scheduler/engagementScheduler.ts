import cron from "node-cron"
import { evaluateEngagementRules } from "../reports_notifications/engagementruleevaluator"
async function batchScheduleEngagement() {
    console.log("Scheduling batch")
    try{
        await evaluateEngagementRules();

    }
    catch(error)
    {console.error("Engagment batch failed:",error)}
    
}
cron.schedule("0 */3 * * *",()=> {
    void batchScheduleEngagement()
},{timezone:"UTC"})

console.log("Batch scheduler activated!")