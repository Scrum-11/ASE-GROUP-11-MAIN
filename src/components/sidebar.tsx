"use client"
import { useState, useEffect } from "react";
import "./sidebar.modules.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutBotton";

const links = [
    { href: "/", label: "Home", permission: "View Dashboard" },
    { href: "/notifications", label: "Notifications", permission:"View Notifications" },
    { href: "/projects", label: "Projects", permission: "View Engagement" },
    { href: "/my-group", label: "My Group", permission: "View Own Group" },
    { href: "/teams", label: "Manage Teams", permission: "Manage Teams" },
    { href: "/admin/login", label: "Admin Panel", permission: "Manage Users" },
];

export default function Sidebar() {
    const [isOpen, ToggleOpen] = useState(false);
    const [studentName, setStudentName] = useState("");
    const [permissions, SetPermissions] = useState<string[]>([]);

    const pathname = usePathname();
    const hidesidebar = ["/authentication/login", "/authentication/register"].includes(pathname);

    useEffect(() => {
        async function GetStudentName() {
            try {
                const response = await fetch("/api/auth/me");
                if (response.ok) {
                    const data = await response.json();
                    const first = data.firstName ?? data.FirstName ?? "";
                    const last = data.lastName ?? data.LastName ?? "";
                    setStudentName(`${first} ${last}`.trim());
                    SetPermissions(data.permissions || []);
                }
            } catch (err) {
                console.error("auth/me error:", err);
            }
        }
        GetStudentName();
    }, [pathname]);

    const visibleLinks = links.filter((item) => permissions.includes(item.permission));

    return (
        <>
        {!hidesidebar &&
            <>
                <button
                    className={`menuButton ${isOpen ? "open" : ""}`}
                    onClick={() => ToggleOpen(!isOpen)}
                >
                    {isOpen ? "X" : "☰"}
                </button>

                <aside className={`sidebar ${isOpen ? "open" : ""}`}>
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
                        {visibleLinks.map((item) => (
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