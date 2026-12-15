
"use client";

import { useState } from "react";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [code, setCode] = useState("");
    const [challengeToken, setChallengeToken] = useState("");
    const [step, setStep] = useState("login");

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch("/api/admin/login", {method: "POST",headers: {"Content-Type": "application/json"},body: JSON.stringify({email,password})
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed.");
                return;
            }

            if (data.requiresTwoFactor) {
                setChallengeToken(data.challengeToken);
                setStep("verify");
                setMessage(data.message);
                return;
            }

            window.location.href = "/admin/page";

        } catch (error) {
            console.error("Login error:", error);
            setMessage("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-background d-flex align-items-center justify-content-center py-3">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-6 col-xl-5">
                        <div className="card shadow border-0 rounded-4">
                            <div className="card-body p-3">

                                <div className="text-center mb-2">
                                    <h2 className="fw-bold mb-1">{step === "login" ? "Login to Admin Panel" : "Verify Your Identity"}</h2>
                                    <p className="text-muted mb-0">{step === "login" ? "Welcome back Enter the Admin Credentials" : "Please enter the verification code sent to your email"}</p>
                                </div>

                                <form onSubmit={handleLogin }>
                                    {step === "login" && (
                                        <>
                                            <div className="mb-2">
                                                <label className="form-label fw-semibold mb-1">Email Address</label>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    placeholder="Enter your email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="mb-2">
                                                <label className="form-label fw-semibold mb-1">Password</label>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control"
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </>
                                    )}




                                    {message && (
                                        <div className="alert alert-info">
                                            {message}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn btn-primary w-100"
                                        disabled={loading}
                                    >
                                        {loading ? "Please wait..." : step === "login" ? "Login" : "Verify Code"}
                                    </button>
                                </form>
                                <hr />

                            </div>
                        </div>

                        <p className="text-center text-muted mt-2 small bg-light rounded">
                            © 2026 EngageTrack 2.0. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
