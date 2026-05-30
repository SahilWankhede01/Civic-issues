import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

function ComplaintCard({ complaint, onUpvote, canUpvote = false }) {
  return (
    <article className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-panel transition hover:-translate-y-1">
      {complaint.imageUrl ? (
        <img src={complaint.imageUrl} alt={complaint.title} className="h-52 w-full object-cover" />
      ) : (
        <div className="flex h-52 items-center justify-center bg-slate-100 text-sm font-semibold text-slate-400">
          No image uploaded
        </div>
      )}

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{complaint.category}</p>
            <h3 className="mt-1 text-xl font-black text-slate-900">{complaint.title}</h3>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <p className="text-sm leading-6 text-slate-600">{complaint.description}</p>

        <div className="space-y-1 text-sm text-slate-500">
          <p>
            Location: {complaint.location?.lat?.toFixed?.(4)}, {complaint.location?.lng?.toFixed?.(4)}
          </p>
          <p>Reported: {new Date(complaint.createdAt).toLocaleDateString()}</p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onUpvote?.(complaint._id)}
            disabled={!canUpvote}
            className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Upvote ({complaint.upvotes?.length || 0})
          </button>
          <Link to={`/complaints/${complaint._id}`} className="text-sm font-bold text-slate-900">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ComplaintCard;
