// UI-S4-01 Project List (S4 Project Management)
// Module Leader sees their projects, creates new ones and deletes empty ones

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import "./projects.modules.css";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";



const cookieStore = await cookies();
const token = cookieStore.get("sessionToken")?.value;

if (!token|| !(await checkSessions(token))) {
    redirect("/authentication/login");
}
interface Project {
    ProjectID: number;
    Title: string;
    Description: string | null;
    ModuleLeaderID: number;
    CreatedAt: string;
}

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        async function loadProjects() {
            try {
                const response = await fetch("/api/projects");
                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || "Failed to load projects");
                } else {
                    setProjects(data);
                }
            } catch {
                setError("Failed to load projects");
            } finally {
                setLoading(false);
            }
        }

        loadProjects();
    }, []);
    useEffect(() => {
        async function checkAccess() {
            const response = await fetch("/api/auth/check-access");
            const data = await response.json();

            if (data.redirect) {
                window.location.href = data.redirect;
            }
        }

        checkAccess();
    }, []);
    async function handleDeleteProject(projectId: number) {
        const confirmed = confirm("Delete this project?");
        if (!confirmed) {
            return;
        }

        setError("");

        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: "DELETE"
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to delete project");
                return;
            }

            setProjects((prev) => prev.filter((project) => project.ProjectID !== projectId));
        } catch {
            setError("Failed to delete project");
        }
    }
    return (
        <main className="container py-4 projectsPage">
            <div className="d-flex justify-content-between align-items-center mb-4 projectsHeader">
                <h1 className="projectsTitle mb-0">My Projects</h1>
                <Link href="/projects/new" className="btn newProjectBtn">
                    New project
                </Link>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {loading ? (
                <p role="status">Loading…</p>
            ) : projects.length === 0 && !error ? (
                <div className="p-4 rounded emptyStateBox">
                    <p className="mb-0">You haven&apos;t created any projects yet</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {projects.map((project) => (
                        <article key={project.ProjectID} className="p-3 rounded projectCard">
                            <div className="d-flex justify-content-between align-items-start gap-3">
                                <div>
                                    <h2 className="h5 mb-1 projectCardTitle">
                                        <Link href={`/projects/${project.ProjectID}`} className="projectLink">
                                            {project.Title}
                                        </Link>
                                    </h2>
                                    <p className="mb-2 text-muted">
                                        {project.Description || "No description provided"}
                                    </p>
                                    <p className="mb-0 small projectDate">
                                        Created: {new Date(project.CreatedAt).toLocaleDateString("en-GB")}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="btn btn-outline-danger btn-sm"
                                    aria-label={`Delete project ${project.Title}`}
                                    onClick={() => handleDeleteProject(project.ProjectID)}
                                >
                                    Delete project
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}