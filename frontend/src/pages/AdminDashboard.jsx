import { useEffect, useMemo, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { adminApi, complaintApi } from "../services/api";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [proofImage, setProofImage] = useState(null);
  const [error, setError] = useState("");
  const [statusBusy, setStatusBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [resolveBusy, setResolveBusy] = useState(false);

  const loadComplaints = async () => {
    try {
      const { data } = await complaintApi.getAll();
      setComplaints(data);
      if (!selectedComplaintId && data.length > 0) {
        setSelectedComplaintId(data[0]._id);
      }
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaints.");
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const selectedComplaint = useMemo(
    () => complaints.find((complaint) => complaint._id === selectedComplaintId) || null,
    [complaints, selectedComplaintId]
  );

  const handleStatusChange = async (id, status) => {
    try {
      setStatusBusy(true);
      await adminApi.updateStatus(id, { status });
      await loadComplaints();
    } catch (_error) {
      setError("Unable to update complaint status.");
    } finally {
      setStatusBusy(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleteBusy(true);
      await adminApi.deleteComplaint(id);
      const remaining = complaints.filter((complaint) => complaint._id !== id);
      setComplaints(remaining);
      setSelectedComplaintId(remaining[0]?._id || null);
    } catch (_error) {
      setError("Unable to delete complaint.");
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleResolve = async (event) => {
    event.preventDefault();

    if (!selectedComplaint) return;
    if (!resolutionNote.trim()) {
      setError("Please add a resolution note before resolving the complaint.");
      return;
    }
    if (!proofImage) {
      setError("Please upload a proof image for the resolved complaint.");
      return;
    }

    const formData = new FormData();
    formData.append("resolutionNote", resolutionNote.trim());
    formData.append("proofImage", proofImage);

    try {
      setResolveBusy(true);
      await adminApi.resolveComplaint(selectedComplaint._id, formData);
      setResolutionNote("");
      setProofImage(null);
      await loadComplaints();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to resolve complaint with proof.");
    } finally {
      setResolveBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Admin resolution center</h1>
        <p className="mt-2 text-slate-600">
          Review complaints, move them through progress, and close them with proof so citizens can verify the fix.
        </p>
      </div>

      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-panel">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Complaint queue</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              {complaints.length} total
            </span>
          </div>

          <div className="space-y-3">
            {complaints.map((complaint) => (
              <button
                key={complaint._id}
                type="button"
                onClick={() => setSelectedComplaintId(complaint._id)}
                className={`w-full rounded-[1.5rem] border p-4 text-left transition ${
                  selectedComplaintId === complaint._id
                    ? "border-brand-500 bg-brand-50"
                    : "border-slate-200 bg-slate-50 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">{complaint.category}</p>
                    <h3 className="mt-1 text-lg font-black text-slate-900">{complaint.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{complaint.description}</p>
                  </div>
                  <StatusBadge status={complaint.status} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-panel">
          {!selectedComplaint ? (
            <p className="text-slate-500">No complaint selected.</p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
                    {selectedComplaint.category}
                  </p>
                  <h2 className="mt-1 text-3xl font-black text-slate-900">{selectedComplaint.title}</h2>
                </div>
                <StatusBadge status={selectedComplaint.status} />
              </div>

              {selectedComplaint.imageUrl ? (
                <img
                  src={selectedComplaint.imageUrl}
                  alt={selectedComplaint.title}
                  className="h-64 w-full rounded-[1.5rem] object-cover"
                />
              ) : null}

              <div className="grid gap-4 rounded-[1.5rem] bg-slate-50 p-5 text-sm text-slate-600 sm:grid-cols-2">
                <p>Reporter: {selectedComplaint.userId?.name || "Citizen"}</p>
                <p>Status: {selectedComplaint.status}</p>
                <p>
                  Coordinates: {selectedComplaint.location?.lat?.toFixed?.(5)}, {selectedComplaint.location?.lng?.toFixed?.(5)}
                </p>
                <p>Created: {new Date(selectedComplaint.createdAt).toLocaleString()}</p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-black text-slate-900">Progress controls</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={statusBusy}
                    onClick={() => handleStatusChange(selectedComplaint._id, "pending")}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-60"
                  >
                    {statusBusy ? "Updating..." : "Mark pending"}
                  </button>
                  <button
                    type="button"
                    disabled={statusBusy}
                    onClick={() => handleStatusChange(selectedComplaint._id, "in-progress")}
                    className="rounded-full bg-amber-500 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {statusBusy ? "Updating..." : "Mark in progress"}
                  </button>
                  <button
                    type="button"
                    disabled={deleteBusy}
                    onClick={() => handleDelete(selectedComplaint._id)}
                    className="rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {deleteBusy ? "Deleting..." : "Delete complaint"}
                  </button>
                </div>
              </div>

              <form onSubmit={handleResolve} className="space-y-4 rounded-[1.5rem] border border-brand-200 bg-brand-50 p-5">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Resolve with proof</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Add a note and upload proof of the fix before marking this complaint resolved.
                  </p>
                </div>

                <textarea
                  rows="4"
                  value={resolutionNote}
                  onChange={(event) => setResolutionNote(event.target.value)}
                  placeholder="Describe what was fixed and what proof the image shows"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => setProofImage(event.target.files?.[0] || null)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                />

                <p className="text-sm font-bold text-slate-800">Admin action: resolve this complaint now</p>

                <button
                  type="submit"
                  disabled={resolveBusy}
                  style={{
                    width: "100%",
                    padding: "14px 20px",
                    borderRadius: "18px",
                    border: "2px solid #166534",
                    backgroundColor: resolveBusy ? "#bbf7d0" : "#16a34a",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: "16px",
                    cursor: resolveBusy ? "not-allowed" : "pointer",
                    opacity: resolveBusy ? 0.7 : 1,
                  }}
                >
                  {resolveBusy ? "Saving resolution..." : "Resolve complaint with proof"}
                </button>
              </form>

              {selectedComplaint.resolutionProofUrl && (
                <div className="space-y-3 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-black text-slate-900">Existing proof</h3>
                    <StatusBadge status={selectedComplaint.status} />
                  </div>
                  <p className="text-sm text-slate-700">{selectedComplaint.resolutionNote}</p>
                  <img
                    src={selectedComplaint.resolutionProofUrl}
                    alt="Resolution proof"
                    className="h-56 w-full rounded-[1.25rem] object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AdminDashboard;
