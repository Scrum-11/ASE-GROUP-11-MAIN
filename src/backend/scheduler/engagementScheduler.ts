import cron from "node-cron"

async function batchScheduleEngagement() {
    console.log("Scheduling batch")
    try{
        //TODO add evaluation

    }
    catch(error)
    {console.error("Engagment batch failed:",error)}
    
}
cron.schedule("0 */3 * * *",()=> {
    void batchScheduleEngagement()
},{timezone:"UTC"})

console.log("Batch scheduler activated!")