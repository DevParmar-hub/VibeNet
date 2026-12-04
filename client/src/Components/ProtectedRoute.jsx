import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { status } = useAuth();
  if (status === "loading") return <div className="pop m-20 text-2xl">Loading...</div>;
  if (status === "anon") return <Navigate to="/login" replace />;
  return <Outlet />;
};

export default ProtectedRoute;