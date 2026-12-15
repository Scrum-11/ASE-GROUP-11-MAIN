"use client";

import { useState } from "react";

interface User {
    UserID: number;
    firstName: string;
    lastName: string;
    Email: string;
    RoleID: number;
}

interface Role{
    RoleID: number;
    RoleName: string;
}

export default function AdminPage(){
    const[editEmail, setEditEmail]= useState("");
    const[deleteEmail, setDeleteEmail]= useState("");

    const [user, setUser] = useState<User | null>(null);
    const [roles, setRoles] = useState<Role[]>([]);
    
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [roleID, setRoleID] = useState("");

    const [editMessage, setEditMessage] = useState("");
    const [deleteMessage, setDeleteMessage] = useState("");

    const [loading, setLoading] = useState(false);

    async function searchUser(event: React.FormEvent){
        event.preventDefault();
        setUser(null);
        setLoading(true);

        try{
            const response = await fetch(`/api/admin/update-user?email=${encodeURIComponent(editEmail)}`);
            const data = await response.json();

            if(!response.ok){
                setEditMessage(data.message);
                return;
            }

            setUser(data.user);
            setRoles(data.roles);

            setFirstName(data.user.firstName);
            setLastName(data.user.lastName);
            setRoleID(String(data.user.RoleID));
        }catch{
            setEditMessage("Something went wrong.");

        }finally{
            setLoading(false);
        }
    }
    async function updateUser(event: React.FormEvent) {
        event.preventDefault();
        setEditMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/admin/update-user", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userID: user?.UserID,
                    firstName,
                    lastName,
                    roleID: Number(roleID)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setEditMessage(data.message);
                return;
            }

            setEditMessage(data.message);

        } catch {
            setEditMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }
    async function deleteUser(event: React.FormEvent) {
        event.preventDefault();

        if (!window.confirm(`Are you sure you want to delete ${deleteEmail}?`)) {
            return;
        }

        setDeleteMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/admin/delete-user", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: deleteEmail
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setDeleteMessage(data.message);
                return;
            }

            setDeleteMessage(data.message);
            setDeleteEmail("");

        } catch {
            setDeleteMessage("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return(
        <main className="container py-4">
            <h1 className="fw-bold">Admin Panel</h1>
            <p className="text-muted"> Welcome to the EngageTrack Admin Panel</p>
            <div className="row g-4 mt-2">
                <div className="col-md-6">
                    <div className="card shadow-sm h-100">
                        <div className="card-body p-4">
                            <h4 className="fw-bold mb-3">Edit Account</h4>
                            <p className="text-muted"> Update a user information and manage their roles.</p>
                            <form onSubmit={searchUser}>
                                <div className="mb-3">
                                    <label className="form-label"> User Email</label>
                                    <input type="email" className="form-control" placeholder="Enter user email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} required/>
                                </div>
                                <button type="submit" className="btn btn-dark w-100" disabled={loading}>Search for User</button>
                            </form>
                            {editMessage && (
                                <p className="mt-3 mb-0 text-danger"> {editMessage}</p>
                            )}
                            {user &&(
                                <form onSubmit={updateUser} className="mt-4">
                                    <hr/>

                                    <div className="mb-3">
                                        <label className="form-label">First Name</label>
                                        <input type="text" className="form-control" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Last Name</label>
                                        <input type="text" className="form-control" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-labe">Role</label>
                                        <select className="form-select" value={roleID} onChange={(e) => setRoleID(e.target.value)} required>
                                            {roles.map((role) => <option key={role.RoleID} value={role.RoleID}>{role.RoleName}</option>)}
                                        </select>
                                    </div>
                                    <button type="submit" className="btn btn-dark w-100" disabled={loading}>Save Changes</button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="card shadow-sm h-100">
                        <div className="card-body p-4">
                            <h4 className="fw-bold mb-3">Delete Account</h4>
                            <p className="text-muted"> Permanently delete a user account from EngageTrack</p>

                            <form onSubmit={deleteUser}>
                                <div className="mb-3">
                                    <label className="form-label">User Email</label>
                                    <input type="email" className="form-control" placeholder="Enter user email" value={deleteEmail} onChange={(e) => setDeleteEmail(e.target.value)} required />

                                </div>
                                <p className="text-danger small">
                                    Warning: This action cannot be undone.
                                </p>

                                <button type="submit" className="btn btn-danger w-100" disabled={loading}>
                                    Delete Account
                                </button>
                            </form>
                            {deleteMessage &&(
                                <p className="mt-3 mb-0 text-danger"> {deleteMessage} </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}