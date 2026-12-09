"use client"
import {useState, useEffect} from "react";
import "./sidebar.modules.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutBotton";


export default function Sidebar()
{
    const [isOpen,ToggleOpen] = useState(false);
    const [studentName, setStudentName] = useState("placeholder");
    const [permissions, SetPermissions] = useState<string[]>([]);

    const pathname = usePathname();
    const hidesidebar = ["/authentication/login", "/authentication/register"].includes(pathname);

    const links = [
        { href: "/", label: "Home" },
        { href: "/notifications", label: "Notifications" },
        { href: "/projects", label: "Projects" },
        { href: "/my-group", label: "My Group" },
    ];

    useEffect(() => {
        async function GetStudentName() {
            const response = await fetch("/api/auth/me");
            if (response.ok) {
                const data = await response.json();
                setStudentName(`${data.FirstName} ${data.LastName}`);
                SetPermissions(data.permissions || []);
            }
        }
        GetStudentName();
    }, []);

    return (
        <>
        {!hidesidebar && 
            <>
                <button className={`menuButton ${IsOpen ? "open" : ""}`} onClick={() => ToggleOpen(!IsOpen)}>{IsOpen ? "X" : "☰"}</button>
                <aside className={`sidebar ${IsOpen ? "open" : ""}`}>
                    <div className="sidebarHeader">
                        <img className="logo" alt="the engagetrack logo" src="/img/EngageTrackLogo.webp" />
                        <h4 className="logoTitle">EngageTrack</h4>
                    </div>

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
                {permissions.includes("View Dashboard")&& (
                    <Link href = "/">Home</Link>
                )} 

                {permissions.includes("View Reports")&& (
                    <Link href = "/notifications">Notifications</Link>
                )}
                {permissions.includes("View Engagement")&& (
                    <Link href = "/projects">Projects</Link>
                )}
                {permissions.includes("View Own Group")&& (
                    <Link href="/my-group">My Group</Link>
                )}
                {permissions.includes("Manage Teams")&& (
                    <Link href="/users">Manage Teams</Link>
                )}
                {permissions.includes("Manage Users")&& (
                    <Link href="/admin">Admin Panel</Link>
                )}
                <div className="mt-auto py-3">
                    <LogoutButton />
                </div>
            </aside>
            </>

                    <nav className="sidebarNav">
                        {links.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={pathname === item.href ? "active" : ""}
                                onClick={() => ToggleOpen(false)}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="sidebarBottom">
                        <LogoutButton />
                    </div>

                </aside>

            </>
        }
        </>
    )

}