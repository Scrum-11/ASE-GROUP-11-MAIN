"use client"
import './sidebar.modules.css';

export default function Sidebar()
{
    return(
        <aside className="sidebar">
            <div className="d-flex flex-row border-bottom border-1 border-dark">
                <img alt = "The engagetrack logo" src = "/img/EngageTrackLogo.webp" width={36} height={36}style={{padding:"4px"}}></img>
                <h4 className='logoTitle'>EngageTrack</h4>
                
            </div>
            
        </aside>
    )
}