import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MapPicker from "../components/MapPicker";
import { complaintApi } from "../services/api";

function CreateComplaintPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "pothole",
    image: null,
  });
  const [location, setLocation] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!location) {
      setError("Please click on the map to pick the complaint location.");
      return;
    }

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("lat", location.lat);
    formData.append("lng", location.lng);

    if (form.image) {
      formData.append("image", form.image);
    }

    try {
      setSubmitting(true);
      const { data } = await complaintApi.create(formData);
      navigate(`/complaints/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={handleSubmit} className="space-y-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-panel">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Report a civic issue</h1>
          <p className="mt-2 text-slate-600">Add a title, details, image, and map pin so the issue is easy to verify.</p>
        </div>

        <input
          type="text"
          placeholder="Complaint title"
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          required
          className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
        />

        <textarea
          rows="5"
          placeholder="Describe what is wrong and why it matters"
          value={form.description}
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          required
          className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
        />

        <select
          value={form.category}
          onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
          className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
        >
          <option value="pothole">Pothole</option>
          <option value="road-damage">Road damage</option>
          <option value="garbage">Garbage</option>
          <option value="hygiene">Hygiene</option>
          <option value="streetlight">Streetlight</option>
          <option value="drainage">Drainage</option>
          <option value="waterlogging">Waterlogging</option>
          <option value="sewage">Sewage</option>
          <option value="other">Other</option>
        </select>

        <input
          type="file"
          accept="image/*"
          onChange={(event) => setForm((current) => ({ ...current, image: event.target.files?.[0] || null }))}
          className="w-full rounded-2xl border border-slate-300 px-4 py-3"
        />

        <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          {location
            ? `Selected location: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
            : "No location selected yet. Click on the map to place the issue."}
        </div>

        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white disabled:bg-slate-300"
        >
          {submitting ? "Submitting complaint..." : "Submit complaint"}
        </button>
      </form>

      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Pick the location</h2>
          <p className="mt-2 text-slate-600">Click anywhere on the map to store the issue coordinates.</p>
        </div>
        <MapPicker value={location} onChange={setLocation} />
      </div>
    </section>
  );
}

export default CreateComplaintPage;
