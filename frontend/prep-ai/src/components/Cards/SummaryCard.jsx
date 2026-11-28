import {
  LuTrash2,
  LuBriefcase,
  LuListChecks,
  LuCalendarDays,
  LuArrowRight,
} from "react-icons/lu";
import { getInitials } from "../../utils/helper";

const MAX_TOPICS = 3;

// "2" -> "2 Years", "1" -> "1 Year"; free text such as "5+ years" is kept as-is.
const formatExperience = (experience) => {
  const value = String(experience ?? "").trim();
  if (!value || value === "-") return "-";
  if (/^\d+(\.\d+)?$/.test(value)) {
    return `${value} ${Number(value) <= 1 ? "Year" : "Years"}`;
  }
  return value;
};

const Stat = ({ icon, label, value }) => (
  <div className="flex flex-col items-center text-center px-2 min-w-0">
    <span className="text-[#FF9324] text-base mb-1" aria-hidden="true">
      {icon}
    </span>
    <span className="text-sm font-semibold text-gray-900 truncate max-w-full">
      {value}
    </span>
    <span className="text-[10px] uppercase tracking-wide text-gray-500">
      {label}
    </span>
  </div>
);

const SummaryCard = ({
  colors,
  role,
  topicsToFocus,
  experience,
  questions,
  description,
  lastUpdated,
  onSelect,
  onDelete,
}) => {
  const topics = (topicsToFocus || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const visibleTopics = topics.slice(0, MAX_TOPICS);
  const hiddenTopicCount = topics.length - visibleTopics.length;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${role || "interview"} session`}
      className="group relative flex flex-col bg-white border border-gray-200/70 rounded-2xl overflow-hidden cursor-pointer shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100 hover:border-orange-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Header */}
      <div className="relative p-4" style={{ background: colors.bgcolor }}>
        <div className="flex items-start gap-3 pr-8">
          <div className="shrink-0 w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
            <span className="text-base font-bold text-gray-800">
              {getInitials(role)}
            </span>
          </div>

          <div className="min-w-0">
            <h2
              className="text-lg font-semibold text-gray-900 leading-snug line-clamp-2"
              title={role}
            >
              {role}
            </h2>

            {visibleTopics.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {visibleTopics.map((topic) => (
                  <span
                    key={topic}
                    className="text-[11px] font-medium text-gray-700 bg-white/80 border border-gray-200 px-2 py-0.5 rounded-full"
                  >
                    {topic}
                  </span>
                ))}
                {hiddenTopicCount > 0 && (
                  <span
                    className="text-[11px] font-medium text-gray-500 px-1.5 py-0.5"
                    title={topics.slice(MAX_TOPICS).join(", ")}
                  >
                    +{hiddenTopicCount} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label={`Delete ${role || ""} session`}
          className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-lg text-rose-500 bg-white/90 border border-rose-100 shadow-sm cursor-pointer transition-opacity hover:bg-rose-50 hover:border-rose-200 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 focus-visible:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <LuTrash2 size={15} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 divide-x divide-gray-100 py-3 border-b border-gray-100">
        <Stat
          icon={<LuBriefcase />}
          label="Experience"
          value={formatExperience(experience)}
        />
        <Stat icon={<LuListChecks />} label="Questions" value={questions} />
        <Stat
          icon={<LuCalendarDays />}
          label="Updated"
          value={lastUpdated || "-"}
        />
      </div>

      {/* Description + call to action */}
      <div className="flex flex-col flex-1 px-4 pt-3 pb-4">
        <p
          className={`text-[13px] line-clamp-2 flex-1 ${
            description ? "text-gray-600" : "text-gray-400 italic"
          }`}
        >
          {description || "No description added"}
        </p>
        <span className="flex items-center gap-1 mt-3 text-xs font-semibold text-[#e07b12]">
          Open session
          <LuArrowRight className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </div>
  );
};

export default SummaryCard;
