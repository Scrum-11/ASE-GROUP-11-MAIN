"use client";

import { useState, useEffect, useCallback, FormEvent, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import "../projects.modules.css";

interface Project {
    ProjectID: number;
    Title: string;
    Description: string | null;
    ModuleLeaderID: number;
    CreatedAt: string;
}

interface Group {
    GroupID: number;
    ProjectID: number;
    GroupName: string;
    SupervisorID: number | null;
}

interface UserSummary {
    UserID: number;
    FirstName: string;
    LastName: string;
}

function GroupManagementContent() {
    const params = useParams<{ projectId: string }>();
    const projectId = params.projectId;

    const [project, setProject] = useState<Project | null>(null);
    const [groups, setGroups] = useState<Group[]>([]);
    const [students, setStudents] = useState<UserSummary[]>([]);
    const [lecturers, setLecturers] = useState<UserSummary[]>([]);
    const [membersByGroup, setMembersByGroup] = useState<Record<number, UserSummary[]>>({});

    const [selectedSupervisors, setSelectedSupervisors] = useState<Record<number, string>>({});
    const [selectedStudents, setSelectedStudents] = useState<Record<number, string>>({});

    const [newGroupName, setNewGroupName] = useState<string>("");
    const [createGroupError, setCreateGroupError] = useState<string>("");
    const [creatingGroup, setCreatingGroup] = useState<boolean>(false);

    const [groupErrors, setGroupErrors] = useState<Record<number, string>>({});
    const [groupSuccess, setGroupSuccess] = useState<Record<number, string>>({});
    const [savingGroup, setSavingGroup] = useState<Record<number, boolean>>({});

    const [loading, setLoading] = useState<boolean>(true);
    const [pageError, setPageError] = useState<string>("");

    const fetchGroupsAndMembers = useCallback(async (id: string) => {
        const groupsResponse = await fetch(`/api/projects/${id}/groups`);
        const groupsData = await groupsResponse.json();

        if (!groupsResponse.ok) {
            throw new Error(groupsData.error || "Failed to load groups");
        }

        const loadedGroups: Group[] = groupsData;
        setGroups(loadedGroups);

        const supervisorSelections: Record<number, string> = {};
        for (const group of loadedGroups) {
            supervisorSelections[group.GroupID] =
                group.SupervisorID !== null ? String(group.SupervisorID) : "";
        }
        setSelectedSupervisors(supervisorSelections);

        const memberEntries = await Promise.all(
            loadedGroups.map(async (group) => {
                const membersResponse = await fetch(`/api/groups/${group.GroupID}/members`);
                const membersData = await membersResponse.json();

                if (!membersResponse.ok) {
                    throw new Error(membersData.error || "Failed to load group members");
                }

                return [group.GroupID, membersData as UserSummary[]] as const;
            })
        );

        const updatedMembers: Record<number, UserSummary[]> = {};
        for (const [groupId, memberList] of memberEntries) {
            updatedMembers[groupId] = memberList;
        }
        setMembersByGroup(updatedMembers);
    }, []);

    useEffect(() => {
        if (!projectId) {
            return;
        }

        async function loadPageData() {
            try {
                const [projectResponse, peopleResponse] = await Promise.all([
                    fetch(`/api/projects/${projectId}`),
                    fetch(`/api/projects/${projectId}/people`)
                ]);

                const [projectData, peopleData] = await Promise.all([
                    projectResponse.json(),
                    peopleResponse.json()
                ]);

                if (!projectResponse.ok) {
                    setPageError(projectData.error || "Failed to load project");
                    setLoading(false);
                    return;
                }

                if (!peopleResponse.ok) {
                    setPageError(peopleData.error || "Failed to load students and lecturers");
                    setLoading(false);
                    return;
                }

                setProject(projectData);
                setStudents(peopleData.students || []);
                setLecturers(peopleData.lecturers || []);

                await fetchGroupsAndMembers(projectId);
            } catch (err) {
                setPageError(err instanceof Error ? err.message : "Failed to load project details");
            } finally {
                setLoading(false);
            }
        }

        loadPageData();
    }, [projectId, fetchGroupsAndMembers]);

    async function handleCreateGroup(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setCreateGroupError("");
        setCreatingGroup(true);

        try {
            const response = await fetch(`/api/projects/${projectId}/groups`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ groupName: newGroupName })
            });

            const data = await response.json();

            if (!response.ok) {
                setCreateGroupError(data.error || "Failed to create group");
                setCreatingGroup(false);
                return;
            }

            setNewGroupName("");
            await fetchGroupsAndMembers(projectId);
        } catch {
            setCreateGroupError("Failed to create group");
        } finally {
            setCreatingGroup(false);
        }
    }

    async function handleSaveSupervisor(groupId: number) {
        setGroupErrors((prev) => ({ ...prev, [groupId]: "" }));
        setGroupSuccess((prev) => ({ ...prev, [groupId]: "" }));
        setSavingGroup((prev) => ({ ...prev, [groupId]: true }));

        const rawValue = selectedSupervisors[groupId] ?? "";
        const supervisorId = rawValue === "" ? null : Number(rawValue);

        try {
            const response = await fetch(`/api/groups/${groupId}/supervisor`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ supervisorId })
            });

            const data = await response.json();

            if (!response.ok) {
                setGroupErrors((prev) => ({
                    ...prev,
                    [groupId]: data.error || "Failed to save supervisor"
                }));
                return;
            }

            setGroups((prev) =>
                prev.map((group) =>
                    group.GroupID === groupId ? { ...group, SupervisorID: supervisorId } : group
                )
            );
            setGroupSuccess((prev) => ({
                ...prev,
                [groupId]: "Supervisor updated"
            }));
        } catch {
            setGroupErrors((prev) => ({
                ...prev,
                [groupId]: "Failed to save supervisor"
            }));
        } finally {
            setSavingGroup((prev) => ({ ...prev, [groupId]: false }));
        }
    }

    async function handleAddStudent(groupId: number) {
        setGroupErrors((prev) => ({ ...prev, [groupId]: "" }));
        setGroupSuccess((prev) => ({ ...prev, [groupId]: "" }));

        const rawValue = selectedStudents[groupId] ?? "";
        if (!rawValue) {
            setGroupErrors((prev) => ({
                ...prev,
                [groupId]: "Please select a student first"
            }));
            return;
        }

        const studentId = Number(rawValue);
        setSavingGroup((prev) => ({ ...prev, [groupId]: true }));

        try {
            const response = await fetch(`/api/groups/${groupId}/members`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ studentId })
            });

            const data = await response.json();

            if (!response.ok) {
                setGroupErrors((prev) => ({
                    ...prev,
                    [groupId]: data.error || "Failed to add student"
                }));
                return;
            }

            setSelectedStudents((prev) => ({ ...prev, [groupId]: "" }));
            await fetchGroupsAndMembers(projectId);
            setGroupSuccess((prev) => ({
                ...prev,
                [groupId]: "Student added to group"
            }));
        } catch {
            setGroupErrors((prev) => ({
                ...prev,
                [groupId]: "Failed to add student"
            }));
        } finally {
            setSavingGroup((prev) => ({ ...prev, [groupId]: false }));
        }
    }

    function getSupervisorName(supervisorId: number | null): string {
        if (supervisorId === null) {
            return "No supervisor assigned";
        }

        const lecturer = lecturers.find((item) => item.UserID === supervisorId);
        return lecturer ? `${lecturer.FirstName} ${lecturer.LastName}` : "No supervisor assigned";
    }

    if (loading) {
        return (
            <main className="container py-4 projectsPage">
                <p role="status">Loading…</p>
            </main>
        );
    }

    if (pageError) {
        return (
            <main className="container py-4 projectsPage">
                <div className="alert alert-danger" role="alert">
                    {pageError}
                </div>
                <Link href="/projects" className="btn btn-outline-secondary">
                    Back to projects
                </Link>
            </main>
        );
    }

    return (
        <main className="container py-4 projectsPage">
            <div className="d-flex justify-content-between align-items-center mb-4 projectsHeader">
                <h1 className="projectsTitle mb-0">{project?.Title || "Project Groups"}</h1>
                <Link href="/projects" className="btn btn-outline-secondary">
                    Back to projects
                </Link>
            </div>

            {project?.Description && (
                <p className="text-muted mb-4">{project.Description}</p>
            )}

            <section className="p-4 rounded mb-4 projectCard" aria-labelledby="create-group-heading">
                <h2 id="create-group-heading" className="h5 mb-3 projectCardTitle">
                    Create a new group
                </h2>
                <form onSubmit={handleCreateGroup} className="row g-2 align-items-end" noValidate>
                    <div className="col-sm-8 col-md-6">
                        <label htmlFor="new-group-name" className="form-label fw-semibold">
                            Group name
                        </label>
                        <input
                            id="new-group-name"
                            type="text"
                            className="form-control"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            aria-invalid={Boolean(createGroupError)}
                            aria-describedby={createGroupError ? "create-group-error" : undefined}
                        />
                    </div>
                    <div className="col-auto">
                        <button
                            type="submit"
                            className="btn newProjectBtn"
                            disabled={creatingGroup}
                        >
                            {creatingGroup ? "Creating…" : "Create group"}
                        </button>
                    </div>
                </form>
                {createGroupError && (
                    <p id="create-group-error" className="text-danger small mt-2 mb-0" role="alert">
                        {createGroupError}
                    </p>
                )}
            </section>

            {groups.length === 0 ? (
                <div className="p-4 rounded emptyStateBox">
                    <p className="mb-0">No groups created for this project yet.</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4">
                    {groups.map((group) => {
                        const members = membersByGroup[group.GroupID] || [];
                        const cardError = groupErrors[group.GroupID] || "";
                        const cardSuccess = groupSuccess[group.GroupID] || "";
                        const isBusy = Boolean(savingGroup[group.GroupID]);

                        return (
                            <article key={group.GroupID} className="p-4 rounded projectCard">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h1 className="h5 mb-0 projectCardTitle"><Link className = "arrow"href = {`/groups/${group.GroupID}/dashboard`}>{group.GroupName}</Link></h1>
                                    <span className="small projectDate fw-semibold">
                                        Supervisor: {getSupervisorName(group.SupervisorID)}
                                    </span>
                                </div>
                               
                                {cardError && (
                                    <div className="alert alert-danger py-2 mb-3" role="alert">
                                        {cardError}
                                    </div>
                                )}

                                {cardSuccess && (
                                    <div className="alert alert-success py-2 mb-3" role="status">
                                        {cardSuccess}
                                    </div>
                                )}

                                <div className="row g-3 align-items-end mb-4">
                                    <div className="col-sm-8 col-md-6">
                                        <label
                                            htmlFor={`supervisor-${group.GroupID}`}
                                            className="form-label fw-semibold"
                                        >
                                            Supervisor
                                        </label>
                                        <select
                                            id={`supervisor-${group.GroupID}`}
                                            className="form-select"
                                            value={selectedSupervisors[group.GroupID] ?? ""}
                                            onChange={(e) =>
                                                setSelectedSupervisors((prev) => ({
                                                    ...prev,
                                                    [group.GroupID]: e.target.value
                                                }))
                                            }
                                        >
                                            <option value="">None</option>
                                            {lecturers.map((lecturer) => (
                                                <option key={lecturer.UserID} value={lecturer.UserID}>
                                                    {lecturer.FirstName} {lecturer.LastName}
                                                </option>
                                            ))}
                                        </select>
                                        
                                    </div>
                                    <div className="col-auto">
                                        <button
                                            type="button"
                                            className="btn newProjectBtn"
                                            disabled={isBusy}
                                            onClick={() => handleSaveSupervisor(group.GroupID)}
                                        >
                                            Save supervisor
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <h3 className="h6 fw-semibold projectCardTitle">Members</h3>
                                    {members.length === 0 ? (
                                        <p className="text-muted small mb-0">No students yet</p>
                                    ) : (
                                        <ul className="mb-0">
                                            {members.map((member) => (
                                                <li key={member.UserID}>
                                                    {member.FirstName} {member.LastName}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="row g-3 align-items-end">
                                    <div className="col-sm-8 col-md-6">
                                        <label
                                            htmlFor={`student-${group.GroupID}`}
                                            className="form-label fw-semibold"
                                        >
                                            Add student
                                        </label>
                                        <select
                                            id={`student-${group.GroupID}`}
                                            className="form-select"
                                            value={selectedStudents[group.GroupID] ?? ""}
                                            onChange={(e) =>
                                                setSelectedStudents((prev) => ({
                                                    ...prev,
                                                    [group.GroupID]: e.target.value
                                                }))
                                            }
                                        >
                                            <option value="">Select a student…</option>
                                            {students.map((student) => (
                                                <option key={student.UserID} value={student.UserID}>
                                                    {student.FirstName} {student.LastName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-auto">
                                        <button
                                            type="button"
                                            className="btn newProjectBtn"
                                            disabled={isBusy}
                                            onClick={() => handleAddStudent(group.GroupID)}
                                        >
                                            Add student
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

export default function ProjectGroupManagementPage() {
    return (
        <Suspense fallback={<p role="status">Loading…</p>}>
            <GroupManagementContent />
        </Suspense>
    );
}
