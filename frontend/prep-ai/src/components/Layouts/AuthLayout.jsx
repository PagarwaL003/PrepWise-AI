import { useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import { UserContext } from "../../context/userContext";

// Full-page wrapper for the standalone /login and /signup routes, so they
// match the landing page instead of rendering bare in the top-left corner.
const AuthLayout = ({ children }) => {
  const { user, loading } = useContext(UserContext);

  // Already signed in: nothing to do on the auth pages.
  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative min-h-screen w-full bg-[#FFFCEF] overflow-hidden">
      <div className="w-[500px] h-[500px] bg-amber-200/20 blur-[65px] absolute top-0 left-0" />
      <div className="relative z-10 container mx-auto px-4 pt-6">
        <header className="mb-10">
          <Link to="/" className="text-[34px] text-black font-bold">
            PrepWise
          </Link>
        </header>
        <div className="flex justify-center pb-16">
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
