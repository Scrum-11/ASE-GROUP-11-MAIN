    "use client"
import { useState, useEffect } from "react";
import MainCard from "./maincard";

export default function HigherCard(){
    const [roleID, setRoleID] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function GetStudentName(){
            try{
                const response = await fetch ("/api/auth/me");
                
                if(response.ok){
                    const data = await response.json();
                    setRoleID(data.RoleID);
                }

            }catch(err){
                console.error("auth/me error:", err);
            }finally{
                setLoading(false);
            }
        }
        
        GetStudentName();
    }, []);
    if(loading){
        return null;
    }

    const canSeeCards = roleID === 2 || roleID === 3 ||roleID === 4;

    if(!canSeeCards){
        return null;
    }
    return(
        <div className="container-fluid d-flex justify-content-center mt-4">
            <div className="row g-4 justify-content-center">
                <div className="col-md-4">
                    <MainCard title="Projects" text="View and Manage Projects. " buttontext="View Projects" href="/projects"/>
                </div>
                <div className="col-md-4">
                    <MainCard title="Notifications" text="View and Manage Notifications. " buttontext="View Projects" href="/notifications"/>
                </div>
                <div className="col-md-4">
                    <MainCard title="Notifications" text="View and Manage Notifications. " buttontext="View Projects" href="/notifications"/>
                </div> 
            </div>
        </div>
    );
}