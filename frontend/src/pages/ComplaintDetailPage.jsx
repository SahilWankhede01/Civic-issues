import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { commentApi, complaintApi } from "../services/api";

function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [{ data: complaintData }, { data: commentsData }] = await Promise.all([
        complaintApi.getById(id),
        commentApi.getByComplaint(id),
      ]);
      setComplaint(complaintData);
      setComments(commentsData);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaint details.");
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUpvote = async () => {
    if (!user) return;

    try {
      await complaintApi.toggleUpvote(id);
      loadData();
    } catch (_error) {
      setError("Unable to update upvote right now.");
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;

    try {
      await commentApi.create({ complaintId: id, text: commentText.trim() });
      setCommentText("");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to post comment.");
    }
  };

  if (error && !complaint) {
    return <p className="text-sm font-semibold text-red-600">{error}</p>;
  }

  if (!complaint) {
    return <p className="text-slate-500">Loading complaint...</p>;
  }

  return (
    <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-panel">
        {complaint.imageUrl ? (
          <img src={complaint.imageUrl} alt={complaint.title} className="h-80 w-full rounded-[1.5rem] object-cover" />
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            {complaint.category}
          </span>
          <StatusBadge status={complaint.status} />
        </div>

        <div>
          <h1 className="text-4xl font-black text-slate-900">{complaint.title}</h1>
          <p className="mt-4 text-base leading-8 text-slate-600">{complaint.description}</p>
        </div>

        <div className="grid gap-3 rounded-[1.5rem] bg-slate-50 p-5 text-sm text-slate-600">
          <p>Reported by: {complaint.userId?.name || "Citizen"}</p>
          <p>
            Coordinates: {complaint.location?.lat?.toFixed?.(5)}, {complaint.location?.lng?.toFixed?.(5)}
          </p>
          <p>Created: {new Date(complaint.createdAt).toLocaleString()}</p>
          <p>Current support: {complaint.upvotes?.length || 0} upvotes</p>
        </div>

        <button
          type="button"
          onClick={handleUpvote}
          disabled={!user}
          className="rounded-full bg-brand-500 px-5 py-3 font-bold text-white disabled:bg-slate-300"
        >
          Upvote complaint
        </button>

        {complaint.status === "resolved" && (complaint.resolutionNote || complaint.resolutionProofUrl) && (
          <div className="space-y-4 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-black text-slate-900">Resolution proof</h2>
              <StatusBadge status={complaint.status} />
            </div>
            {complaint.resolutionNote && <p className="text-sm leading-7 text-slate-700">{complaint.resolutionNote}</p>}
            {complaint.resolutionProofUrl && (
              <img
                src={complaint.resolutionProofUrl}
                alt="Resolution proof"
                className="h-72 w-full rounded-[1.5rem] object-cover"
              />
            )}
            {complaint.resolvedAt && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Resolved on {new Date(complaint.resolvedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="text-2xl font-black text-slate-900">Community comments</h2>
          <div className="mt-4 space-y-4">
            {comments.length === 0 && <p className="text-slate-500">No comments yet.</p>}
            {comments.map((comment) => (
              <div key={comment._id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-bold text-slate-900">{comment.userId?.name || "Citizen"}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{comment.text}</p>
                <p className="mt-2 text-xs text-slate-400">{new Date(comment.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {user && (
          <form onSubmit={handleCommentSubmit} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-panel">
            <h3 className="text-xl font-black text-slate-900">Add a comment</h3>
            <textarea
              rows="4"
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Share extra context or updates"
              className="mt-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
            />
            <button type="submit" className="mt-4 rounded-full bg-slate-900 px-5 py-3 font-bold text-white">
              Post comment
            </button>
          </form>
        )}
      </aside>
    </section>
  );
}

export default ComplaintDetailPage;
