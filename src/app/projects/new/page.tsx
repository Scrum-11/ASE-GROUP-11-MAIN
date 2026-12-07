// UI-S4-02 Project Form - create (S4 Project Management)
// Module Leader enters a title and description, then uploads PDF/DOCX materials

"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "../projects.modules.css";

export default function NewProjectPage() {
    const router = useRouter();

    const [title, setTitle] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [file, setFile] = useState<File | null>(null);
    const [createdProjectId, setCreatedProjectId] = useState<number | null>(null);

    const [titleError, setTitleError] = useState<string>("");
    const [fileError, setFileError] = useState<string>("");
    const [generalError, setGeneralError] = useState<string>("");
    const [saving, setSaving] = useState<boolean>(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setTitleError("");
        setFileError("");
        setGeneralError("");
        setSaving(true);

        try {
            let projectId = createdProjectId;

            if (projectId === null) {
                const projectResponse = await fetch("/api/projects", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ title, description })
                });

                const projectData = await projectResponse.json();

                if (!projectResponse.ok) {
                    if (projectResponse.status === 400) {
                        setTitleError(projectData.error || "Project title is required");
                    } else {
                        setGeneralError(projectData.error || "Failed to create project");
                    }
                    setSaving(false);
                    return;
                }

                projectId = projectData.projectId;
                setCreatedProjectId(projectId);
            } else {
                const updateResponse = await fetch(`/api/projects/${projectId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ title, description })
                });

                const updateData = await updateResponse.json();

                if (!updateResponse.ok) {
                    if (updateResponse.status === 400) {
                        setTitleError(updateData.error || "Project title is required");
                    } else {
                        setGeneralError(updateData.error || "Failed to update project");
                    }
                    setSaving(false);
                    return;
                }
            }

            if (file) {
                const formData = new FormData();
                formData.append("file", file);

                const uploadResponse = await fetch(`/api/projects/${projectId}/materials`, {
                    method: "POST",
                    body: formData
                });

                const uploadData = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    if (uploadResponse.status === 400) {
                        setFileError(uploadData.error || "Invalid file");
                    } else {
                        setGeneralError(uploadData.error || "Failed to upload material");
                    }
                    setSaving(false);
                    return;
                }
            }

            router.push("/projects");
        } catch {
            setGeneralError("Something went wrong while saving the project");
            setSaving(false);
        }
    }

    return (
        <main className="container py-4 projectsPage">
            <div className="mb-4 projectsHeader">
                <h1 className="projectsTitle mb-0">New Project</h1>
            </div>

            {generalError && (
                <div className="alert alert-danger" role="alert">
                    {generalError}
                </div>
            )}

            <form onSubmit={handleSubmit} className="p-4 rounded projectCard" noValidate>
                <div className="mb-3">
                    <label htmlFor="title" className="form-label fw-semibold">
                        Title
                    </label>
                    <input
                        id="title"
                        type="text"
                        className="form-control"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(titleError)}
                        aria-describedby={titleError ? "title-error" : undefined}
                    />
                    {titleError && (
                        <p id="title-error" className="text-danger small mt-1 mb-0" role="alert">
                            {titleError}
                        </p>
                    )}
                </div>

                <div className="mb-3">
                    <label htmlFor="description" className="form-label fw-semibold">
                        Description
                    </label>
                    <textarea
                        id="description"
                        className="form-control"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div className="mb-4">
                    <label htmlFor="material" className="form-label fw-semibold">
                        Course material (optional)
                    </label>
                    <input
                        id="material"
                        type="file"
                        className="form-control"
                        accept=".pdf,.docx"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        aria-invalid={Boolean(fileError)}
                        aria-describedby={fileError ? "material-error" : undefined}
                    />
                    {fileError && (
                        <p id="material-error" className="text-danger small mt-1 mb-0" role="alert">
                            {fileError}
                        </p>
                    )}
                </div>

                <div className="d-flex gap-2">
                    <button
                        type="submit"
                        className="btn newProjectBtn"
                        disabled={saving}
                    >
                        {saving ? "Saving…" : "Create project"}
                    </button>
                    <Link href="/projects" className="btn btn-outline-secondary">
                        Cancel
                    </Link>
                </div>
            </form>
        </main>
    );
}