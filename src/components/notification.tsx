"use client"

import { useState, useEffect } from 'react';
import './notification.modules.css';
import { title } from 'process';

export default function Notification({NotificationId,SupervisorId,ReportID,Title,Content,Status,GeneratedDate }: Readonly<{ 
    NotificationId:string|null,
    SupervisorId:string|null,
    ReportID:string|null,
    Title:string|null,
    Content:string|null,
    Status:string|null,
    GeneratedDate :Date|null
}>) {

    const [isMobile, setIsMobile] = useState(false);
    const [isOpen,ToggleOpen] = useState(false);

    useEffect(() => {
        function checkSize(){
            setIsMobile(window.innerWidth < 576);
        }
        checkSize();
        window.addEventListener('resize', checkSize);
        return () => {
            window.removeEventListener('resize', checkSize);
        };
    }, []);

    return(
    <div className="notification text-center rounded  m-3">
        <button className='expandNotification' onClick={() => ToggleOpen(!isOpen)}>...</button>
        
        <div className= {`options ${isOpen?"":"closed"}`}>
            <button className='text-end' onClick={() => ToggleOpen(!isOpen)}>X</button>
            <button>Pin</button>
            <button>Acknowledge</button>
        </div>
        
        <h4>{Title}</h4>
        <p className='content'>{Content}</p>
        
        {ReportID!=null&& <button className='viewbutton'>View Report</button>}
        <h5 className='date'>{GeneratedDate?.toLocaleDateString()}</h5>
    </div>
    )
}