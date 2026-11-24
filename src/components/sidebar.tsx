"use client"
import { useState } from 'react';
import './sidebar.modules.css';

export default function Sidebar()
{
    const [isOpen,ToggleOpen] = useState(false);
    return(
        <>
        <button className="menuButton" onClick={() => ToggleOpen(!isOpen)}>|||</button>
        <aside className={`sidebar ${isOpen?"open":""}`}>
            <div className="d-flex flex-row border-bottom border-1 border-dark">
                <img alt = "The engagetrack logo" src = "/img/EngageTrackLogo.webp" width={36} height={36}style={{padding:"4px"}}></img>
                <h4 className='logoTitle'>EngageTrack</h4>
                
            </div>
            
        </aside>
        
        </>
    )
}