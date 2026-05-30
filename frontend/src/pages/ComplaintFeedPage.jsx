import { useEffect, useState } from "react";
import ComplaintCard from "../components/ComplaintCard";
import { useAuth } from "../context/AuthContext";
import { complaintApi } from "../services/api";

function ComplaintFeedPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const { data } = await complaintApi.getAll();
      setComplaints(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleUpvote = async (id) => {
    if (!user) return;

    try {
      await complaintApi.toggleUpvote(id);
      loadComplaints();
    } catch (_error) {
      setError("Unable to update upvote right now.");
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Complaint feed</h1>
        <p className="mt-2 text-slate-600">See what residents have already reported and support issues that need urgent attention.</p>
      </div>

      {loading && <p className="text-slate-500">Loading complaints...</p>}
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {complaints.map((complaint) => (
          <ComplaintCard
            key={complaint._id}
            complaint={complaint}
            onUpvote={handleUpvote}
            canUpvote={Boolean(user)}
          />
        ))}
      </div>
    </section>
  );
}

export default ComplaintFeedPage;
