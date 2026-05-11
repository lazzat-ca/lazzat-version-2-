import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    // Call backend for login
    const res = await fetch(`${API_BASE}/admin-auth`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (data.ok) {
      setError("");
      navigate("/admin/menu");
    } else {
      setError(data.error || "Invalid credentials");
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
        <input
          type="password"
          className="w-full border border-gold bg-black text-gold p-2 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-gold"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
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
