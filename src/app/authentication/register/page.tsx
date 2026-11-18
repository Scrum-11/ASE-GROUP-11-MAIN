"use client";

import { useState } from "react";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [enable2FA, setEnable2FA] = useState(false);
  const [showterms, setShowTerms] = useState(false);

  return (
    <main className="auth-background d-flex align-items-center justify-content-center py-3">
        <div className="container">
            <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-6 col-xl-5">
                    <div className="card shadow border-0 rounded-4">
                        <div className="card-body p-3">
                            <div className="text-center mb-2">
                                <h2 className="fw-bold mb-1">Create Account</h2>
                                <p className="text-muted mb-0">Register to EngageTrack 2.0</p>
                            </div>
                            <form onSubmit={(e) => e.preventDefault()}>
                                <div className="mb-2">
                                    <label className="form-label fw-semibold mb-1">Full Name</label>
                                    <input type="text" className="form-control" placeholder="Enter your full name" required />
                                </div>
                                <div className="mb-2">
                                    <label className="form-label fw-semibold mb-1">Email</label>
                                    <input type="email" className="form-control" placeholder="Enter your email" required />
                                </div>
                                <div className="mb-2">
                                    <label className="form-label fw-semibold mb-1">Password</label>
                                    <input type={showPassword ? "text" : "password"} className="form-control" placeholder="Enter your password" required />
                                </div>
                                <div className="mb-2">
                                    <label className="form-label fw-semibold mb-1">Confirm Password</label>
                                    <input type={showPassword ? "text" : "password"} className="form-control" placeholder="Confirm your password" required />
                                </div>
                                <div className="mb-2">
                                    <div className="border rounded-3 p-2 mb-2">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input" type="checkbox" id="enable2FA" checked={enable2FA} onChange={() => setEnable2FA(!enable2FA)} />
                                            <label className="form-check-label" htmlFor="enable2FA">
                                                Enable Two-Factor Authentication (2FA)
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div className="mb-2">
                                    <div className="form-check">
                                        <input type="checkbox" className="form-check-input" id="terms" required/>
                                        <label className="form-check-label" htmlFor="terms">
                                            I agree to the {""} <a href="#" className="text-decoration-underline" onClick={(e) => {e.preventDefault(); setShowTerms(true);}}>
                                                Terms and Conditions
                                            </a>
                                        </label>
                                    </div>
                                </div>
                                {showterms && (
                                    <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex justify-content-center align-items-center" style={{ zIndex: 1050 }}>
                                        <div className="card shadow p-4" style={{ maxWidth: "500px", width: "90%" }}>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h4 className="fw-bold mb-0">Terms and Conditions</h4>

                                                <button
                                                    type="button"
                                                    className="btn-close"
                                                    onClick={() => setShowTerms(false)}
                                                ></button>
                                            </div>

                                            <p>
                                                By creating an EngageTrack 2.0 account, you agree to the following:
                                            </p>

                                            <ul>
                                                <li>You must provide accurate account information.</li>
                                                <li>You are responsible for keeping your password secure.</li>
                                                <li>You must not access features without permission.</li>
                                                <li>Your account activity may be monitored for project engagement.</li>
                                            </ul>

                                            <button
                                                type="button"
                                                className="btn btn-primary w-100"
                                                onClick={() => setShowTerms(false)}
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">
                                    Create Account
                                </button>
                                <p className="text-center text-muted small">Already have an account?{" "} <a href="/authentication/login" className="text-decoration-none fw-semibold"> Sign in here </a></p>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>
  );
}
