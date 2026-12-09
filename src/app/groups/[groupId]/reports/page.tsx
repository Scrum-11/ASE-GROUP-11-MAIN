"use client"
import ReportCard from "@/components/reportcard";

import './reports.modules.css';
import { useState, useEffect, Suspense } from "react";
import { useSearchParams,useParams } from "next/navigation";

import Link from "next/link";
import { convertToTypeScriptDate } from "@/utility/datetimeconverter"


interface reportRow {
    ReportID: string;
    SupervisorID: number;
    StudentID: number;
    GithubCommits: number;
    LogIns: number;
    TrelloActivity: number;
    GeneratedDate: string;
    DateStart: string;
    DateEnd: string;
}

interface student{
    id:number
    name:string
}

function ReportsContent() {
    const params = useParams<{groupId:string}>();
    const groupid = Number(params.groupId);
    const [startDate, selectStartDate] = useState("");
    const [endDate, selectEndDate] = useState("");
    const [selectedStudent, setSelectedStudent] = useState("ALLSTUDENTS");

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [reports, setReports] = useState<reportRow[]>([]);
    const [students,setStudents]=useState<student[]>([]);
    async function fetchReports() {
        try {
            setLoading(true);
            setError("");
            const response = await fetch(`/api/reports?groupId=${groupid}`);
            const data = await response.json()
            if (!response.ok) { throw new Error(data.error || "Report fetching failed"); }
            setReports(data.reports)

        }
        catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Unable to load reports")
        }
        finally {
            setLoading(false);
        }
    }

     async function fetchStudents() {
        try {
            
            const response = await fetch(`/api/groups/${groupid}/members`);
            const data  = await response.json()
            if (!response.ok) { throw new Error(data.error || "Group member fetching failed"); }
            setStudents(data.map((member:any)=>({
                id:member.UserId, name:`${member.FirstName} ${member.LastName}`
            })))

        }
        catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Unable to load group members")
        }
        finally {
            setLoading(false);
        }
    }
    useEffect(() => {

        if (groupid > 0) { fetchReports(); fetchStudents();}
        else { setError("Invald group ID") }
        
    }, [groupid])
    async function generateStudentReport(studentID: Number) {
        const response = await fetch("/api/reports", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentId: studentID, groupId: groupid, startDate, endDate })
        })
        const data = await response.json()
        if (!response.ok) { throw new Error(data.error || "Report generation failed") }
    }
    async function generateReportHandler() {
        try {
            setLoading(true);
            setError("")

            if (!groupid || !startDate || !endDate || !selectedStudent) { setError("Please ensure all fields are filled"); return; }
            else if (startDate > endDate) { setError("Start date cannot be after end date"); return; }

            if (selectedStudent === "ALLSTUDENTS") {
                students.forEach(student => {
                    generateStudentReport(student.id)
                });
            }
            else{generateStudentReport(Number(selectedStudent))}
            await fetchReports();
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "Report data error.")
        }
        finally { setLoading(false) }
    }

    return (
        <>
            <main className="py-3">
                <div className="Title">
                    <h1><Link className = "arrow"href = {`/groups/${groupid}/dashboard`}>{`< `}</Link>
                    Reports </h1>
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
                                <option value="ALLSTUDENTS">All students</option>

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
                        <button
                            className="genbutton"
                            onClick={generateReportHandler}
                            disabled={loading}
                        >Generate</button>
                        {error && (
                            <p className="text-danger mt-1">{error}</p>
                        )}
                    </div>
                    <div className="text-center">
                        <h2>Generated Reports</h2>
                        <div className="cardHolder scrollbar">
                            {loading && (
                                <p>Loading reports...</p>
                            )}
                            {!loading && reports.length === 0 && (
                                <p>No reports yet generated.</p>
                            )}
                            {reports.map(report => {
                                const student = students.find(s => s.id === report.StudentID);
                                return (
                                    <ReportCard key={report.ReportID}
                                        studentName={student?.name ?? `Student ${report.StudentID}`}
                                        Message="Engagement report"
                                        GithubCommits={report.GithubCommits}
                                        TrelloCards={report.TrelloActivity}
                                        Logins={report.LogIns}
                                        StartDate={(report.DateStart.slice(0, 10))}
                                        EndDate={report.DateEnd.slice(0, 10)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}

export default function Home() {
    return (
        <Suspense fallback={<p>Loading reports page</p>}>
            <ReportsContent />
        </Suspense>
    )
}