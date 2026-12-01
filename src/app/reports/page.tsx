"use client"
import ReportCard from "@/components/reportcard";

import './reports.modules.css';
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
interface reportRow {
    ReportID: string;
    SupervisorID: number;
    StudentID: number;
    GitubCommits: number;
    LogIns: number;
    TrelloActivity: number;
    GeneratedDate: string;
    DateStart: string;
    DateEnd: string;
}

export default function Home() {
    const students = [
        { id: 1, name: "Test" },
        { id: 2, name: "Test 2" },
        { id: 3, name: "Test 3 " },
        { id: 4, name: "Test 4" }
    ]
    const groupid = Number(useSearchParams().get("groupId"))
    const [startDate, selectStartDate] = useState("");
    const [endDate, selectEndDate] = useState("");
    const [selectedStudent, setSelectedStudent] = useState("");

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [reports, setReports] = useState<Report[]>([]);

    useEffect(() => {
        async function fetchReports() {
            try {
                setLoading(true);
                setError("");
                const response = await fetch(`/api/reports?groupId=${groupid}`);
                const data = await response.json()
                if (!response.ok) { throw new Error(data.Error || "Report fetchign failed"); }
                setReports(data.reports)

            }
            catch (error) {
                console.error(error);
                setError(error instanceof Error ? error.message : "Unable to load reports")
            }
            finally{
                setLoading(false);
            }
        }
        if (groupid>0){fetchReports();}
        else{setError("Invald group ID")}
    },[groupid])
    

    return (
        <>
            <main className="py-3">
                <div className="Title">
                    <h1>Reports </h1>
                </div>
                <div className="section py-3">

                    <div className="reportGenerator d-flex flex-column align-items-center py-1">
                        <h2>Report Generator</h2>
                        <p className="mx-4">To generate a report, please select a student, a start date and end date. To generate a report for all students in the group, select the <b>"all students"</b> in the select box.</p>
                        <div className="d-flex flex-column align-items-center">
                            <label>Select Student</label>
                            <select
                                id="studentSelect"
                                className="form-select w-auto"
                                value={selectedStudent}
                                onChange={(e) => setSelectedStudent(e.target.value)}
                            >
                                <option value="">All students</option>

                                {students.map((student =>
                                    <option key={student.id}
                                        value={student.id}>{student.name}</option>

                                ))}

                            </select>
                        </div>
                        <div className="d-flex flex-column flex-md-row justify-content-center align-items-center w-100">

                            <div className="d-flex flex-column align-items-center mx-3">
                                <label>Start Date</label>
                                <input
                                    type="date" id="startDate" className="form-control" value={startDate}
                                    onChange={(e) => selectStartDate(e.target.value)}
                                />
                            </div>
                            <div className="d-flex flex-column align-items-center mx-3">
                                <label>End Date</label>
                                <input
                                    type="date" id="endDate" className="form-control" value={endDate}
                                    min={startDate || undefined}
                                    onChange={(e) => selectEndDate(e.target.value)}
                                />
                            </div>
                        </div>
                        <button className="genbutton">Generate</button>

                    </div>
                    <div className="text-center">
                        <h2>Generated Reports</h2>
                        <div className="cardHolder scrollbar">
                            <ReportCard studentName="John Doe" Message="blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah blah !" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023, 0, 1)} EndDate={new Date(2023, 3, 1)} />
                            <ReportCard studentName="John Doe" Message="Great job!" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023, 0, 1)} EndDate={new Date(2023, 3, 1)} />
                            <ReportCard studentName="John Doe" Message="Great job!" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023, 0, 1)} EndDate={new Date(2023, 3, 1)} />
                            <ReportCard studentName="John Doe" Message="Great job!" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023, 0, 1)} EndDate={new Date(2023, 3, 1)} />
                            <ReportCard studentName="John Doe" Message="Great job!" GithubCommits={10} Logins={0} TrelloCards={0} StartDate={new Date(2023, 0, 1)} EndDate={new Date(2023, 3, 1)} />

                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}