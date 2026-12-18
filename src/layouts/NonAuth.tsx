import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store";

const NonAuth = () => {
  const location = useLocation()
  const { user } = useAuthStore();
  if (user !== null) {
    const returnTo = new URLSearchParams(location.search).get("returnTo") || "/"
    const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") && !returnTo.includes(String.fromCharCode(92)) && !returnTo.startsWith("/auth") ? returnTo : "/"
    return <Navigate to={safeReturn} replace={true} />;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
};

export default NonAuth;
