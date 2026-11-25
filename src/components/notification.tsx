"use client"

import { useState, useEffect } from 'react';
import './reportcard.modules.css';

export default function Notification({studentName,Message,GithubCommits,Logins,TrelloCards,StartDate,EndDate }: Readonly<{ studentName: string, Message: string, GithubCommits: number, Logins: number, TrelloCards: number, StartDate: Date, EndDate: Date }>) {

    const [isMobile, setIsMobile] = useState(false);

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
    <div className="report-card text-center  rounded  m-3">
        
    </div>
    )
}