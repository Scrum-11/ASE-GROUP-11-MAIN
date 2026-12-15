"use client";

import { useState, useEffect } from "react";
import "../projects/projects.modules.css";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";



const cookieStore = await cookies();
const token = cookieStore.get("sessionToken")?.value;

if (!token|| !(await checkSessions(token))) {
    redirect("/authentication/login");
}
interface UserSummary {
    UserID: number;
    FirstName: string;
    LastName: string;
}

interface GroupLink {
    LinkID: number;
    GroupID: number;
    Platform: "GitHub" | "Trello";
    URL: string;
    UpdatedAt: string;
}

interface StudentGroup {
    GroupID: number;
    GroupName: string;
    ProjectID: number;
    Title: string;
    FirstName: string | null;
    LastName: string | null;
    members: UserSummary[];
    links: GroupLink[];
}

export default function MyGroupPage() {
    const [groups, setGroups] = useState<StudentGroup[]>([]);
    const [linkInputs, setLinkInputs] = useState<Record<string, string>>({});
    const [cardErrors, setCardErrors] = useState<Record<number, string>>({});
    const [cardSuccess, setCardSuccess] = useState<Record<number, string>>({});
    const [savingLink, setSavingLink] = useState<Record<string, boolean>>({});

    const [loading, setLoading] = useState<boolean>(true);
    const [pageError, setPageError] = useState<string>("");

    useEffect(() => {
        async function loadMyGroups() {
            try {
                const response = await fetch("/api/my-groups");
                const data = await response.json();

                if (!response.ok) {
                    setPageError(data.error || "Failed to load your groups");
                    return;
                }

                const loadedGroups: StudentGroup[] = data;
                setGroups(loadedGroups);

                const initialInputs: Record<string, string> = {};
                for (const group of loadedGroups) {
                    const githubUrl =
                        group.links.find((l) => l.Platform === "GitHub")?.URL ?? "";
                    const trelloUrl =
                        group.links.find((l) => l.Platform === "Trello")?.URL ?? "";

                    initialInputs[`${group.GroupID}-GitHub`] = githubUrl;
                    initialInputs[`${group.GroupID}-Trello`] = trelloUrl;
                }
                setLinkInputs(initialInputs);
            } catch {
                setPageError("Failed to load your groups");
            } finally {
                setLoading(false);
            }
        }

        loadMyGroups();
    }, []);

    async function handleSaveLink(groupId: number, platform: "GitHub" | "Trello") {
        const key = `${groupId}-${platform}`;
        const url = linkInputs[key] ?? "";

        setCardErrors((prev) => ({ ...prev, [groupId]: "" }));
        setCardSuccess((prev) => ({ ...prev, [groupId]: "" }));
        setSavingLink((prev) => ({ ...prev, [key]: true }));

        try {
            const response = await fetch(`/api/groups/${groupId}/links`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ platform, url })
            });

            const data = await response.json();

            if (!response.ok) {
                setCardErrors((prev) => ({
                    ...prev,
                    [groupId]: data.error || `Failed to save ${platform} link`
                }));
                return;
            }

            setCardSuccess((prev) => ({
                ...prev,
                [groupId]: `${platform} link saved`
            }));
        } catch {
            setCardErrors((prev) => ({
                ...prev,
                [groupId]: `Failed to save ${platform} link`
            }));
        } finally {
            setSavingLink((prev) => ({ ...prev, [key]: false }));
        }
    }

    function getSupervisorDisplay(group: StudentGroup): string {
        if (group.FirstName && group.LastName) {
            return `${group.FirstName} ${group.LastName}`;
        }
        return "No supervisor assigned";
    }

    return (
        <main className="container py-4 projectsPage">
            <div className="mb-4 projectsHeader">
                <h1 className="projectsTitle mb-0">My Group</h1>
            </div>

            {pageError && (
                <div className="alert alert-danger" role="alert">
                    {pageError}
                </div>
            )}

            {loading ? (
                <p role="status">Loading…</p>
            ) : groups.length === 0 && !pageError ? (
                <div className="p-4 rounded emptyStateBox">
                    <p className="mb-0">You haven&apos;t been added to a group yet</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4">
                    {groups.map((group) => {
                        const errorMessage = cardErrors[group.GroupID] || "";
                        const successMessage = cardSuccess[group.GroupID] || "";
                        const errorElementId = `group-error-${group.GroupID}`;
                        const githubKey = `${group.GroupID}-GitHub`;
                        const trelloKey = `${group.GroupID}-Trello`;

                        return (
                            <article key={group.GroupID} className="p-4 rounded projectCard">
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                                    <div>
                                        <h2 className="h5 mb-1 projectCardTitle">
                                            {group.GroupName}
                                        </h2>
                                        <p className="text-muted mb-0">
                                            Project: {group.Title}
                                        </p>
                                    </div>
                                    <span className="small projectDate fw-semibold">
                                        Supervisor: {getSupervisorDisplay(group)}
                                    </span>
                                </div>

                                {errorMessage && (
                                    <div
                                        id={errorElementId}
                                        className="alert alert-danger py-2 mb-3"
                                        role="alert"
                                    >
                                        {errorMessage}
                                    </div>
                                )}

                                {successMessage && (
                                    <div className="alert alert-success py-2 mb-3" role="status">
                                        {successMessage}
                                    </div>
                                )}

                                <div className="mb-4">
                                    <h3 className="h6 fw-semibold projectCardTitle">Members</h3>
                                    {group.members.length === 0 ? (
                                        <p className="text-muted small mb-0">No members listed</p>
                                    ) : (
                                        <ul className="mb-0">
                                            {group.members.map((member) => (
                                                <li key={member.UserID}>
                                                    {member.FirstName} {member.LastName}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="row g-3 align-items-end mb-3">
                                    <div className="col-sm-8 col-md-7">
                                        <label
                                            htmlFor={`github-${group.GroupID}`}
                                            className="form-label fw-semibold"
                                        >
                                            GitHub URL
                                        </label>
                                        <input
                                            id={`github-${group.GroupID}`}
                                            type="url"
                                            className="form-control"
                                            placeholder="https://github.com/..."
                                            value={linkInputs[githubKey] ?? ""}
                                            onChange={(e) =>
                                                setLinkInputs((prev) => ({
                                                    ...prev,
                                                    [githubKey]: e.target.value
                                                }))
                                            }
                                            aria-invalid={Boolean(errorMessage)}
                                            aria-describedby={
                                                errorMessage ? errorElementId : undefined
                                            }
                                        />
                                    </div>
                                    <div className="col-auto">
                                        <button
                                            type="button"
                                            className="btn newProjectBtn"
                                            disabled={Boolean(savingLink[githubKey])}
                                            onClick={() =>
                                                handleSaveLink(group.GroupID, "GitHub")
                                            }
                                        >
                                            {savingLink[githubKey] ? "Saving…" : "Save GitHub link"}
                                        </button>
                                    </div>
                                </div>

                                <div className="row g-3 align-items-end">
                                    <div className="col-sm-8 col-md-7">
                                        <label
                                            htmlFor={`trello-${group.GroupID}`}
                                            className="form-label fw-semibold"
                                        >
                                            Trello URL
                                        </label>
                                        <input
                                            id={`trello-${group.GroupID}`}
                                            type="url"
                                            className="form-control"
                                            placeholder="https://trello.com/..."
                                            value={linkInputs[trelloKey] ?? ""}
                                            onChange={(e) =>
                                                setLinkInputs((prev) => ({
                                                    ...prev,
                                                    [trelloKey]: e.target.value
                                                }))
                                            }
                                            aria-invalid={Boolean(errorMessage)}
                                            aria-describedby={
                                                errorMessage ? errorElementId : undefined
                                            }
                                        />
                                    </div>
                                    <div className="col-auto">
                                        <button
                                            type="button"
                                            className="btn newProjectBtn"
                                            disabled={Boolean(savingLink[trelloKey])}
                                            onClick={() =>
                                                handleSaveLink(group.GroupID, "Trello")
                                            }
                                        >
                                            {savingLink[trelloKey] ? "Saving…" : "Save Trello link"}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
