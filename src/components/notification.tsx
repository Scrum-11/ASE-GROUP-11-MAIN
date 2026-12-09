"use client"

import { useState, useEffect } from 'react';
import './notification.modules.css';
import { useRouter } from 'next/navigation';



export default function Notification({ NotificationId, ReportID,GroupID, Title, Content, Status, GeneratedDateString,onStatusChange }: Readonly<{
    NotificationId: number,
    ReportID: string | null,
    GroupID: number | null,
    Title: string | null,
    Content: string | null,
    Status: string | null,
    GeneratedDateString: string,
    onStatusChange:()=>void
}>) {
    async function updateNotiStatus(status: "PINNED" | "READ"| "UNREAD") {
        try {
            const response = await fetch("/api/notifications",{
                method:"PATCH",headers:{"Content-Type":"application/json"},
                body:JSON.stringify({notificationId:NotificationId,status})
            })
            const data = await response.json()
            if (!response.ok){throw new Error(data.error||"Failed to update notification")}
            setCurrentStatus(status);
            onStatusChange()
        }
        catch (error) {
            console.error(error instanceof Error ? error.message : "Failed to fetch notifications")
        }
    }

    const [isMobile, setIsMobile] = useState(false);
    const [isOpen, ToggleOpen] = useState(false);
    const [currentStatus,setCurrentStatus] = useState(Status)

    useEffect(() => {
        function checkSize() {
            setIsMobile(window.innerWidth < 576);
        }
        checkSize();
        window.addEventListener('resize', checkSize);
        return () => {
            window.removeEventListener('resize', checkSize);
        };
    }, []);
    const router = useRouter();
    function viewReport(){
        if (GroupID===null){return;}
        router.push(`/groups/${GroupID}/reports`)
    }
    return (
        <div className="notification text-center rounded  m-1">
            <button className='expandNotification' onClick={() => ToggleOpen(!isOpen)}>...</button>

            <div className={`options ${isOpen ? "" : "closed"}`}>
                <button className='text-end' onClick={() => ToggleOpen(!isOpen)}>X</button>
                <button onClick={()=> updateNotiStatus(currentStatus === "PINNED"?"UNREAD":"PINNED")}>{currentStatus==="PINNED"?"Unpin":"Pin"}</button>
                <button onClick={()=> updateNotiStatus(currentStatus === "UNREAD"?"READ":"UNREAD")}>{currentStatus==="READ"?"Unarchive":"Acknowledge"}</button>
               
            </div>

            <h4>{Title}</h4>
            <p className='content'>{Content}</p>

            {ReportID != null && <button className='viewbutton' onClick={viewReport}>View Report</button>}
            <h5 className='date'>{GeneratedDateString.slice(0,10)}</h5>
        </div>
    )
}