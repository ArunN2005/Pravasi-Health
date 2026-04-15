"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [phone, setPhone] = useState("9876543210");
  const [otp, setOtp] = useState("123456");
  const [requestedRole, setRequestedRole] = useState("worker");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      phone,
      otp,
      requestedRole,
      adminPasscode,
      redirect: true,
      callbackUrl: "/overview",
    });

    if (result?.error) {
      setError("Sign-in failed. Use OTP 123456 for local demo and provide admin passcode for privileged roles.");
    }
    setLoading(false);
  };

  return (
    <main className="login-shell">
      <section className="login-card">
        <p className="sidebar-kicker">PravasiCare</p>
        <h1>Dashboard Sign In</h1>
        <p>Use worker phone + OTP. Demo OTP is 123456 when Twilio credentials are not configured.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Phone
            <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </label>
          <label>
            OTP
            <input value={otp} onChange={(event) => setOtp(event.target.value)} required />
          </label>
          <label>
            Role
            <select value={requestedRole} onChange={(event) => setRequestedRole(event.target.value)}>
              <option value="worker">Worker</option>
              <option value="govt_official">Govt Official</option>
              <option value="doctor">Doctor</option>
              <option value="ngo">NGO</option>
              <option value="employer">Employer</option>
            </select>
          </label>
          {requestedRole !== "worker" ? (
            <label>
              Admin Passcode
              <input
                type="password"
                value={adminPasscode}
                onChange={(event) => setAdminPasscode(event.target.value)}
                required
              />
            </label>
          ) : null}
          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}
