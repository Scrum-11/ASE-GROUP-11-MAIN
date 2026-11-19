import ReportCard from "@/components/reportcard";

export default function Home() {
    return (
        <>
        <h1>Welcome to the Home Page</h1>
        <p>This is the main content of the home page.</p>
        <ReportCard studentName="John Doe" Message="Great job!" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023,0,1)} EndDate={new Date(2023,3,1)} />
        </>
    );
}