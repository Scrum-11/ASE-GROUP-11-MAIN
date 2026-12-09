"use client"
import { useState, useEffect } from 'react';
import './sidebar.modules.css';
import Link from 'next/link';
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutBotton";


export default function Sidebar()
{
    const [isOpen,ToggleOpen] = useState(false);
    const [studentName, setStudentName] = useState("placeholder");
    const [canManageProjects, setCanManageProjects] = useState<boolean>(false);
    const [canViewMyGroup, setCanViewMyGroup] = useState<boolean>(false);

    const pathname = usePathname();
    const hidesidebar = ["/authentication/login","/authentication/register"].includes(pathname);

    useEffect(() => {
        async function getStudentName() {
            const response = await fetch("/api/auth/me");
            if (response.ok) {
                const data = await response.json();
                setStudentName(`${data.FirstName} ${data.LastName}`);
            }
        }
        getStudentName();
    }, []);

    useEffect(() => {
        async function loadNavigationPermissions() {
            try {
                const response = await fetch("/api/navigation");
                if (!response.ok) {
                    return;
                }
                const data = await response.json();
                setCanManageProjects(Boolean(data.canManageProjects));
                setCanViewMyGroup(Boolean(data.canViewMyGroup));
            } catch {
                setCanManageProjects(false);
                setCanViewMyGroup(false);
            }
        }

        loadNavigationPermissions();
    }, []);

    return(
        <>
        {!hidesidebar&&
            <>

            <button className={`menuButton ${isOpen?"open":""}`}
            onClick={() => ToggleOpen(!isOpen)}>|||</button>
            <aside className={`sidebar d-flex flex-column ${isOpen?"open":""}`}>
                <div className="d-flex flex-row border-bottom border-1 border-dark">
                    <img className='logo' alt = "The engagetrack logo" src = "/img/EngageTrackLogo.webp" style={{padding:"4px"}}></img>
                    <h4 className='logoTitle'>EngageTrack</h4>
                    
                </div>
                <div className="d-flex flex-row py-3">
                    <img className='logo' alt="The icon of a profile" src="/img/profilePicture.webp" style={{padding:"4px"}}></img>
                    <p className='logoTitle'>{studentName || "Loading..."}</p>
                </div>
                <Link href = "/">Home</Link>
                <Link href = "/notifications">Notifications</Link>
                {canManageProjects && <Link href="/projects">Projects</Link>}
                {canViewMyGroup && <Link href="/my-group">My Group</Link>}
                <div className="mt-auto py-3">
                    <LogoutButton />
                </div>
            </aside>
            </>

        }
        </>
    )
}
