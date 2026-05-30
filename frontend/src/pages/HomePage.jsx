import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ComplaintCard from "../components/ComplaintCard";
import { useAuth } from "../context/AuthContext";
import { complaintApi } from "../services/api";

function HomePage() {
  const { user } = useAuth();
  const [latestComplaints, setLatestComplaints] = useState([]);

  useEffect(() => {
    const loadComplaints = async () => {
      try {
        const { data } = await complaintApi.getAll();
        setLatestComplaints(data.slice(0, 3));
      } catch (_error) {
        setLatestComplaints([]);
      }
    };

    loadComplaints();
  }, []);

  return (
    <section className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex rounded-full bg-brand-100 px-4 py-2 text-sm font-bold text-brand-700">
            Civic issues, clearly tracked
          </span>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight text-slate-900 sm:text-6xl">
            Help your city respond faster to potholes, road damage, garbage, drainage, hygiene issues, and more.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-600">
            CivicTrack gives residents a simple way to report problems with location pins, photos,
            comments, and community upvotes so the most urgent issues rise to the top.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/complaints" className="rounded-full bg-brand-500 px-6 py-3 font-bold text-white shadow-lg shadow-brand-500/20">
              Browse complaints
            </Link>
            <Link to={user ? "/create" : "/login"} className="rounded-full border border-slate-300 bg-white px-6 py-3 font-bold text-slate-800">
              {user ? "Report an issue" : "Login to report"}
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] bg-gradient-to-br from-brand-900 via-brand-700 to-brand-300 p-8 text-white shadow-panel">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/15 p-5 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Visibility</p>
              <p className="mt-3 text-2xl font-black">Every complaint pinned on the map</p>
            </div>
            <div className="rounded-2xl bg-slate-950/20 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Evidence</p>
              <p className="mt-3 text-2xl font-black">Image uploads backed by Cloudinary</p>
            </div>
            <div className="rounded-2xl bg-slate-950/20 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Coverage</p>
              <p className="mt-3 text-2xl font-black">Roads, sanitation, drainage, lighting, and other issues</p>
            </div>
            <div className="rounded-2xl bg-white/15 p-5 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Accountability</p>
              <p className="mt-3 text-2xl font-black">Admins can move issues to resolved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Recent complaints</h2>
            <p className="mt-2 text-slate-600">A quick snapshot of the latest reports from the community.</p>
          </div>
          <Link to="/complaints" className="text-sm font-bold text-brand-700">
            View all complaints
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {latestComplaints.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-8 text-slate-500 shadow-panel">
              No complaints have been reported yet.
            </div>
          ) : (
            latestComplaints.map((complaint) => (
              <ComplaintCard key={complaint._id} complaint={complaint} canUpvote={Boolean(user)} />
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default HomePage;
