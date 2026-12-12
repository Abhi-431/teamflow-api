import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Welcome, {user?.name}</h1>
      <p className="text-gray-600">Role: {user?.role}</p>
      <button onClick={logout} className="mt-4 bg-sky-400 text-white px-4 py-2 rounded-lg">
        Logout
      </button>
    </div>
  );
}