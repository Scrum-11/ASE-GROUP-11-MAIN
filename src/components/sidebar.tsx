"use client"
import {useState, useEffect} from "react";
import "./sidebar.modules.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutBotton";

export default function Sidebar() {
    const [IsOpen, ToggleOpen] = useState(false);
    const [studentName, setStudentName] = useState("");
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

                    <div className="profileSection">
                        <img className="profileImage" alt="profile image" src="/img/profilePicture.webp" />
                        <p className="profileName">{studentName || "Loading..."}</p>
                    </div>

                    <p className="navHeading">MENU</p>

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