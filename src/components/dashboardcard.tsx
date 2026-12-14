"use client"

import { useState, useEffect } from "react";
import MainCard from "./maincard";
import './dashboard.modules.css';

export default function DashboardCard(){
    const [permissions, setPermissions] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function GetPermissions(){
            try{
                const response = await fetch ("/api/auth/me");
                if(response.ok){
                    const data = await response.json();
                    console.log("User permissions:", data.permissions);
                    setPermissions(data.permissions || [] );
                }
            }catch(err){
                console.error("Permissions error:", err);
            }finally{
                setLoading(false);
            }
        }
        GetPermissions();
    }, []);

    if(loading){
        return null;
    }

        const canViewOwnGroup = permissions.includes("View Own Group");
        const canManageTeams = permissions.includes("Manage Teams");
        const canViewNotifications = permissions.includes("View Notifications");

    if(!canViewOwnGroup && !canViewNotifications && !canManageTeams ){
        return null;
    }
    return(
        <div className="container-fluid mt-4">
            <div className="row g-4 justify-content-center">
                {canViewNotifications  && (
                    <div className="col-md-6">
                        <div className="dashboard-card">
                            <i className="bi bi-people fs-4"></i>
                            <h5 className="mb-0 fw-bold">Notifications</h5>
                        </div>
                        <p className="text-secondary"></p>
                        <MainCard title="Notifications" text="See your latest notification" buttontext="View Notification" href="/notifications" />
                    </div>
                )}
                {canViewOwnGroup && (
                    <div className="col-md-6">
                        <div className="dashboard-card">
                            <i className="bi bi-people fs-4"></i>
                            <h5 className="mb-0 fw-bold">My Group</h5>
                        </div>
                        <p className="text-secondary"></p>
                        <MainCard title="My Group" text="See your assigned group and members." buttontext="View Group" href="/my-group" />
                    </div>
                )}
                {canManageTeams && (
                    <div className="col-md-6">
                        <MainCard
                            title="Manage Teams"
                            text="View and manage project groups and team members."
                            buttontext="Manage Teams"
                            href="/teams"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}