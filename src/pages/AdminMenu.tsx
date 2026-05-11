import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminMenu() {

const API_BASE = "/api";

function fetchAPI(endpoint, opts = {}) {
  return fetch(`${API_BASE}/${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  }).then(res => res.json());
}

  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("admin-session");
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchAPI("menu-crud").then(res => {
      if (res.ok) setMenu(res.data);
      else setError(res.error || "Failed to load menu");
      setLoading(false);
    });
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("admin-session");
    navigate("/admin");
  }

  if (loading) return <div className="p-8">Loading menu...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Menu Management</h2>
        <button onClick={handleLogout} className="bg-gold text-black px-4 py-2 rounded font-bold hover:bg-yellow-400 transition">Logout</button>
      </div>
      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Image</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Category</th>
            <th className="border p-2">Price</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {menu.map(item => (
            <tr key={item.id}>
              <td className="border p-2">
                {item.image && <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />}
              </td>
              <td className="border p-2">{item.name}</td>
              <td className="border p-2">{item.category}</td>
              <td className="border p-2">${item.price}</td>
              <td className="border p-2">Edit | Delete</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
