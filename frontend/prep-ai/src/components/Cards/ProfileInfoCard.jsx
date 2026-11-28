import { useContext, useState } from "react";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import { LuLogOut } from "react-icons/lu";
import toast from "react-hot-toast";

const ProfileInfoCard = () => {
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();
  // Track which image URL failed to load, so a broken link falls back to the letter.
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  const handleLogout = () => {
    // Navigate first: clearing the user while still on a protected page
    // makes ProtectedRoute redirect to /login before this navigation runs.
    navigate("/", { replace: true });
    localStorage.clear();
    clearUser();
    toast.success("Logged Out!");
  };
  return (
    user && (
      <div className="flex items-center">
        {user.profileImageUrl && user.profileImageUrl !== failedImageUrl ? (
          <img
            src={user.profileImageUrl}
            alt={user.name || "Profile"}
            className="w-11 h-11 bg-gray-300 rounded-full mr-3 object-cover"
            onError={() => setFailedImageUrl(user.profileImageUrl)}
          />
        ) : (
          <div
            className="w-11 h-11 rounded-full mr-3 flex items-center justify-center bg-linear-to-r from-[#FF9324] to-[#e99a4b] text-white text-lg font-semibold select-none"
            aria-label={user.name || "Profile"}
          >
            {user.name?.trim().charAt(0).toUpperCase() || "?"}
          </div>
        )}
        <div>
          <div className="text-[17px] text-black font-black leading-3">
            {user.name || ""}
          </div>
          <div>
            <button
              className=" text-amber-600 text-[14px] font-semibold cursor-pointer hover:underline flex mt-1.5 gap-1"
              onClick={handleLogout}
            >
              <LuLogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    )
  );
};

export default ProfileInfoCard;
