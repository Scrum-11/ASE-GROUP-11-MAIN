"use client";

import { useState } from "react";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

    return (
      <main className="auth-background d-flex align-items-center justify-content-center py-3">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6 col-xl-5">
              <div className="card shadow border-0 rounded-4">
                <div className="card-body p-3">

                  <div className="text-center mb-2">
                    <h2 className="fw-bold mb-1">Login to Your Account</h2>
                    <p className="text-muted mb-0">Welcome back to EngageTrack 2.0</p>
                  </div>

                  <form onSubmit={(e) => e.preventDefault()}>
                    <div className="mb-2">
                      <label className="form-label fw-semibold mb-1">Email Address</label>
                      <input type="email" className="form-control" placeholder="Enter your email" required />
                    </div>

                    <div className="mb-2">
                        <label className="form-label fw-semibold mb-1">Password</label>
                        <input type={showPassword ? "text" : "password"} className="form-control" placeholder="Enter your password" required />
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="rememberMe"/>
                            <label className="form-check-label" htmlFor="rememberMe"> Remember me </label>
                        </div>
                        <a href="/authentication/forgot-password" className="text-decoration-none"> Forgot Password?</a>
                    </div>

                    <button type="submit" className="btn btn-primary w-100">Login </button>
                  </form>

                  <hr />

                  <p className="text-center text-muted small">Don't have an account?{" "} <a href="/authentication/register" className="text-decoration-none fw-semibold"> Create one here </a></p>
                </div>
              </div>

              <p className="text-center text-muted mt-2 small bg-light rounded"> © 2026 EngageTrack 2.0. All rights reserved.</p>
            </div>
          </div>
        </div>
      </main>
    );
}