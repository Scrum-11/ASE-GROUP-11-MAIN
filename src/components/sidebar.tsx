"use client"
import { useState } from 'react';
import './sidebar.modules.css';
import Link from 'next/link';
import { usePathname } from "next/navigation";

export default function Sidebar()
{
    const [isOpen,ToggleOpen] = useState(false);
    const pathname = usePathname();
    const hidesidebar = ["/authentication/login","/authentication/register"].includes(pathname);
    return(
        <>
        {!hidesidebar&&
            <>

            <button className={`menuButton ${isOpen?"open":""}`}
            onClick={() => ToggleOpen(!isOpen)}>|||</button>
            <aside className={`sidebar ${isOpen?"open":""}`}>
                <div className="d-flex flex-row border-bottom border-1 border-dark">
                    <img className='logo' alt = "The engagetrack logo" src = "/img/EngageTrackLogo.webp" style={{padding:"4px"}}></img>
                    <h4 className='logoTitle'>EngageTrack</h4>
                    
                </div>
                <div className="d-flex flex-row py-3">
                    <img className='logo' alt = "The icon of a profile" src = "/img/profilePicture.webp" style={{padding:"4px"}} ></img>
                    <p className='logoTitle'>placeholder</p>
                </div>
                <Link href = "/">Home</Link>
                <Link href = "/notifications">Notifications</Link>
                <Link href="/projects">Projects</Link>
                <Link href="/my-group">My Group</Link>
                
            </aside>
            </>

        }
        </>
    )
}