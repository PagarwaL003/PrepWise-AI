import { useEffect, useState } from "react";
import { LuPlus, LuSparkles, LuRefreshCw } from "react-icons/lu";
import { CARD_BG } from "../../utils/data";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/Layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import SummaryCard from "../../components/Cards/SummaryCard";
import moment from "moment";
import CreateSessionForm from "./CreateSessionForm";
import Modal from "../../components/Modal";
import DeleteAlertContent from "../../components/DeleteAlertContent";
import SpinnerLoader from "../../components/Loader/SpinnerLoader";

const Dashboard = () => {
  const navigate = useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    open: false,
    data: null,
  });

  const fetchAllSessions = async () => {
    setLoadError(false);
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      setSessions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching session data ", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };
  const deleteSession = async (sessionData) => {
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(sessionData?._id));
      toast.success("Session Deleted");
      setOpenDeleteAlert({
        open: false,
        data: null,
      });
      fetchAllSessions();
    } catch (error) {
      console.error("Error deleting session data ", error);
    }
  };

  useEffect(() => {
    fetchAllSessions();
  }, []);

  return (
    <DashboardLayout>
      <div className="contianer mx-auto pt-4 pb-4">
        {isLoading && (
          <div className="flex justify-center pt-24">
            <SpinnerLoader />
          </div>
        )}

        {!isLoading && loadError && (
          <div className="flex flex-col items-center text-center px-6 pt-24">
            <h2 className="text-lg font-semibold text-black">
              Couldn't load your sessions
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-sm">
              Something went wrong while fetching your interview sessions.
              Please check your connection and try again.
            </p>
            <button
              className="flex items-center gap-2 mt-6 text-sm font-semibold text-amber-700 border border-amber-300 bg-amber-50 hover:bg-amber-100 px-5 py-2 rounded-full cursor-pointer"
              onClick={() => {
                setIsLoading(true);
                fetchAllSessions();
              }}
            >
              <LuRefreshCw />
              Try again
            </button>
          </div>
        )}

        {!isLoading && !loadError && sessions.length === 0 && (
          <div className="flex flex-col items-center text-center px-6 pt-20">
            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center">
              <LuSparkles className="text-4xl text-[#FF9324]" />
            </div>
            <h2 className="text-xl font-semibold text-black mt-6">
              No interview sessions yet
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-md">
              Create your first session by choosing a role, your experience
              and the topics to focus on. PrepWise will generate tailored
              interview questions and answers for you.
            </p>
            <button
              className="flex items-center gap-2 mt-6 font-semibold bg-linear-to-r from-[#FF9324] to-[#e99a4b] text-sm text-white px-6 py-2.5 rounded-full hover:bg-black transition-colors cursor-pointer hover:shadow-lg hover:shadow-orange-200"
              onClick={() => setOpenCreateModal(true)}
            >
              <LuPlus className="text-lg" />
              Create your first session
            </button>
          </div>
        )}

        {!isLoading && !loadError && sessions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-7 pt-1 pb-6 px-4 md:px-0 ml-5">
            {sessions?.map((data, index) => (
              <SummaryCard
                key={data?._id}
                colors={CARD_BG[index % CARD_BG.length]}
                role={data?.role || ""}
                topicsToFocus={data?.topicsToFocus || ""}
                experience={data?.experience || "-"}
                questions={data?.questions?.length || "-"}
                description={data?.description || ""}
                lastUpdated={
                  data?.updatedAt
                    ? moment(data.updatedAt).format("Do MMM YYYY")
                    : ""
                }
                onSelect={() => navigate(`/interview-prep/${data?._id}`)}
                onDelete={() => setOpenDeleteAlert({ open: true, data })}
              />
            ))}
          </div>
        )}
        <button
          className="h-12 md:h-12 flex items-center justify-center gap-3 font-semibold bg-linear-to-r from-[#FF9324] to-[#e99a4b] text-sm text-white px-7 py-2.5 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer hover:shadow-2xl hover:shadow-orange-300 fixed bottom-10 md:bottom-20 right-10 md:right-20"
          onClick={() => setOpenCreateModal(true)}
        >
          <LuPlus className="text-2xl text-white" />
          Add New
        </button>
      </div>

      <Modal
        isOpen={openCreateModal}
        onClose={() => {
          setOpenCreateModal(false);
        }}
        hideHeader
      >
        <div>
          <CreateSessionForm />
        </div>
      </Modal>

      <Modal
        isOpen={openDeleteAlert?.open}
        onClose={() => {
          setOpenDeleteAlert({ open: false, data: null });
        }}
        title="Delete Alert"
      >
        <div className="w-[30vw]">
          <DeleteAlertContent
            content="Are you sure you want to delete this session detail?"
            onDelete={() => deleteSession(openDeleteAlert.data)}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default Dashboard;
