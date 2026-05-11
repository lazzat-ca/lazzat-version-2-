import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin-auth`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      let data = null;
      try {
        data = await res.json();
      } catch {
        // Not JSON (404, 500, etc)
        setError("Server error or endpoint not found. Please check deployment.");
        setLoading(false);
        return;
      }
      setLoading(false);
      if (data.ok && data.token) {
        setError("");
        localStorage.setItem("admin-session", data.token);
        navigate("/admin/menu");
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black">
      <form
        onSubmit={handleSubmit}
        className="bg-black border border-gold rounded-lg shadow-lg w-80 p-8"
        style={{ boxShadow: "0 4px 32px #000a, 0 0 0 2px #bfa14a33" }}
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gold">Admin Login</h2>
        <label className="block mb-2 text-gold font-semibold">Email</label>
        <input
          type="email"
          className="w-full border border-gold bg-black text-gold p-2 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-gold"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <label className="block mb-2 text-gold font-semibold">Password</label>
        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            className="w-full border border-gold bg-black text-gold p-2 rounded focus:outline-none focus:ring-2 focus:ring-gold pr-10"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gold hover:text-yellow-400 focus:outline-none"
            tabIndex={-1}
            onClick={() => setShowPassword(v => !v)}
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M15.75 15.75A6 6 0 018.25 8.25m7.5 7.5A6 6 0 008.25 8.25m7.5 7.5A9.77 9.77 0 0121 12c-1.5-4.5-6-7.5-9-7.5-1.5 0-3 .375-4.5 1.125M3 3a9.77 9.77 0 003.75 3.75" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            )}
          </button>
        </div>
        {error && <div className="text-red-500 mb-2 text-center">{error}</div>}
        <button
          type="submit"
          className="w-full bg-gold text-black py-2 rounded font-bold mt-2 hover:bg-yellow-400 transition"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <style>{`
        .bg-gold { background-color: #bfa14a; }
        .text-gold { color: #bfa14a; }
        .border-gold { border-color: #bfa14a; }
        .focus\:ring-gold:focus { box-shadow: 0 0 0 2px #bfa14a; }
      `}</style>
    </div>
  );
}
