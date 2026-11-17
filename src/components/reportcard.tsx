"use client"

import { useState } from 'react';
import './reportcard.modules.css';

export default function ReportCard({studentName,Message,GithubCommits,Logins,TrelloCards }: Readonly<{ studentName: string, Message: string, GithubCommits: number, Logins: number, TrelloCards: number }>) {
    const total = GithubCommits + Logins + TrelloCards;
    const maxwidth = 80;
    const GithubCommitsWidth = (total > 0) ? (GithubCommits / total) * maxwidth : 0;
    const LoginsWidth = (total > 0) ? (Logins / total) * maxwidth : 0;
    const TrelloCardsWidth = (total > 0) ? (TrelloCards / total) * maxwidth : 0;

    return(
    <div className="card text-center  rounded  m-3 mx-7">
        
        <h2>{studentName}</h2>
         <div className="d-flex justify-content-left">
            <p className="stat-label" style = {{color: '#08306B'}}>Github Commits:</p>
            <div className="progress-bar" style={{ width: `${GithubCommitsWidth}%`, backgroundColor: '#08306B' }}> {GithubCommits}</div>
        </div>

        <div className="d-flex justify-content-left">
            <p className="stat-label" style = {{color: '#08519C'}}>Logins:</p>
            <div className="progress-bar" style={{ width: `${LoginsWidth}%`, backgroundColor: '#08519C' }}> {Logins}</div>
        </div>
        <div className="d-flex justify-content-left">
            <p className="stat-label" style = {{color: '#2171B5'}}>Trello Cards:</p>
            <div className="progress-bar" style={{ width: `${TrelloCardsWidth}%`, backgroundColor: '#2171B5' }}> {TrelloCards}</div>
        </div>

            <h5>{Message}</h5> 
    </div>
    )
}