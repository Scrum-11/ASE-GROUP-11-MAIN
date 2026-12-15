import {cookies} from "next/headers";
import{redirect} from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";
import pool from "@/backend/database";
import { RowDataPacket } from "mysql2";
import { use } from "react";

interface Team extends RowDataPacket {
    GroupID: number;
    GroupName: string;
    ProjectTitle:string;
    SupervisorFirstName: string;
    SupervisorLastName: string;

}

export default async function TeamsPage(){
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if(!token || !(await checkSessions(token))){
        redirect("/authentication/login");
    }

    const user = await checkSessions(token);

    if(!user){
        redirect("/authentication/login");
    }
    const [permissions] = await pool.execute<RowDataPacket[]>(        

        `SELECT permissions.PermissionName
        FROM role_permissions
        JOIN permissions
        ON role_permissions.PermissionID = permissions.PermissionID
        WHERE role_permissions.RoleID = ?`,
        [user.RoleID]
    );
    const canManageTeams = permissions.some(
        p => p.PermissionName === "Manage Teams"
    );
    const [groups] = await pool.execute<Team[]>(
        `SELECT
            projectgroups.GroupID,
            projectgroups.GroupName,
            projects.Title AS ProjectTitle,
            users.FirstName AS SupervisorFirstName,
            users.LastName AS SupervisorLastName
         FROM projectgroups
         JOIN projects
         ON projectgroups.ProjectID = projects.ProjectID
         LEFT JOIN users
         ON projectgroups.SupervisorID = users.UserID
         WHERE projectgroups.IsActive = 1`
    );
    return(
        <main className="container py-4">
            <h1 className="fw-bold mb-2">Manage Teams</h1>
            <p className="text-secondary mb-4">View and manage active project groups.</p>
            <div className="row g-4">
                {groups.length === 0 ?(
                    <p className="text-secondary">No active groups found.</p>
                ) : ( groups.map(group => (
                    <div className="col-md-6 col-lg-4" key={group.GroupID}>
                        <div className="card p-4 h-100 shadow-sm">
                            <h4 className="fw-bold"> {group.GroupName}</h4>
                            <p className="mb-2">
                                <strong>Project:</strong>{group.ProjectTitle}
                            </p>
                            <p className="mb-3">
                                <strong>Supervisor:</strong>{""}
                                {group.SupervisorFirstName ? `${group.SupervisorFirstName} ${group.SupervisorLastName}`: "Not assigned"}
                            </p>
                            <span className="badge bg-success align-self-start">Active</span>
                        </div>
                    </div>

                    ))
                )}
            </div>
        </main>
    )
}