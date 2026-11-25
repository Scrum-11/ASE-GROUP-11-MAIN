"use client"

import { useState, useEffect } from 'react';
import './reportcard.modules.css';

export default function ReportCard({studentName,Message,GithubCommits,Logins,TrelloCards,StartDate,EndDate }: Readonly<{ studentName: string, Message: string, GithubCommits: number, Logins: number, TrelloCards: number, StartDate: Date, EndDate: Date }>) {
    const total = GithubCommits + Logins + TrelloCards;
    const maxwidth = 80;
    const GithubCommitsWidth = (total > 0) ? (GithubCommits / total) * maxwidth : 0;
    const LoginsWidth = (total > 0) ? (Logins / total) * maxwidth : 0;
    const TrelloCardsWidth = (total > 0) ? (TrelloCards / total) * maxwidth : 0;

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
        {!isMobile?
        <div className="d-flex justify-content-between p-1">
            <h2>{studentName}</h2>
            <h6>{StartDate.toLocaleDateString()} - {EndDate.toLocaleDateString()}</h6>
        </div>
        :<h2>{studentName}</h2>}
        <div className="statholder">
            <div className={`${!isMobile?"d-flex justify-content-left":"d-flex flex-column-reverse justify-content center"} stat`}>

                <p className="stat-label" style = {{color: '#08306B'}}>Github Commits:</p>
                <div className="progress-bar" style={{  [isMobile?"height":"width"]: `${GithubCommitsWidth}%`
                , backgroundColor: '#08306B' }}> {GithubCommits}</div>
            </div>

            <div className={`${!isMobile?"d-flex justify-content-left":"d-flex flex-column-reverse justify-content center"} stat`}>
                <p className="stat-label" style = {{color: '#08519C'}}>Logins:</p>
                <div className="progress-bar" style={{ [isMobile?"height":"width"]: `${LoginsWidth}%`
                , backgroundColor: '#08519C' }}> {Logins}</div>
            </div>
             <div className={`${!isMobile?"d-flex justify-content-left":"d-flex flex-column-reverse justify-content center"} stat`}>
                <p className="stat-label" style = {{color: '#2171B5'}}>Trello Cards:</p>
                <div className="progress-bar" style={{ [isMobile?"height":"width"]: `${TrelloCards}%`
                , backgroundColor: '#2171B5' }}> {Logins}</div>
            </div> 
            
        </div>  
        <h5>{Message}</h5> 
        {isMobile&&( 
            <h6>{StartDate.toLocaleDateString()} - {EndDate.toLocaleDateString()}</h6>
        )}
    </div>
    )
}