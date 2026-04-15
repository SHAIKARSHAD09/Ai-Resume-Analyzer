import { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";

interface Job {
  id: number;
  title: string;
  company: string;
  status: string;
}

const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState("applied");
  const [loading, setLoading] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs");
      setJobs(res.data);
    } catch {
      toast.error("Failed to load jobs");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const addJob = async () => {
    if (!title.trim() || !company.trim()) {
      toast.error("Job title and company are required");
      return;
    }

    setLoading(true);

    try {
      await API.post("/jobs", { title, company, status });

      toast.success("Job added 💼");

      setTitle("");
      setCompany("");
      setStatus("applied");

      fetchJobs();
    } catch {
      toast.error("Failed to add job");
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id: number) => {
    try {
      await API.delete(`/jobs/${id}`);
      toast.success("Job deleted 🗑️");
      fetchJobs();
    } catch {
      toast.error("Failed to delete job");
    }
  };

 return (
  <div
    style={{
      minHeight: "calc(100vh - 56px)",
      background: "#f8f5f0", // 🔥 cream background
      padding: "30px",
    }}
  >
    <div className="container">

      <h3 className="mb-4 fw-bold text-center text-dark">
        Job Tracker 💼
      </h3>

      {/* 🔥 ADD JOB */}
      <div
        className="p-4 mb-4 shadow-sm"
        style={{
          borderRadius: "16px",
          background: "#ffffff",
        }}
      >
        <h5 className="mb-3 text-dark">Add New Job</h5>

        <input
          className="form-control mb-2"
          placeholder="Job Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          className="form-control mb-2"
          placeholder="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />

        <select
          className="form-control mb-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="applied">Applied</option>
          <option value="interview">Interview</option>
          <option value="rejected">Rejected</option>
        </select>

        <button
          className="btn btn-primary fw-bold d-flex align-items-center justify-content-center"
          onClick={addJob}
          disabled={loading}
        >
          {loading && (
            <div className="spinner-border spinner-border-sm me-2"></div>
          )}
          {loading ? "Adding..." : "Add Job"}
        </button>
      </div>

      {/* 🔥 JOB LIST */}
      <div
        className="p-4 shadow-sm"
        style={{
          borderRadius: "16px",
          background: "#ffffff",
        }}
      >
        <h5 className="mb-3 text-dark">My Jobs</h5>

        {jobs.length === 0 ? (
          <p className="text-muted">No jobs added yet</p>
        ) : (
          jobs.map((job) => (
            <div
              key={job.id}
              className="d-flex justify-content-between align-items-center py-3"
              style={{
                borderBottom: "1px solid #eee",
              }}
            >
              <div>
                <strong className="text-dark">{job.title}</strong>
                <div className="small text-muted">
                  {job.company} • {job.status}
                </div>
              </div>

              <button
                className="btn btn-outline-danger btn-sm"
                onClick={() => deleteJob(job.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>

    </div>
  </div>
);};

export default Jobs;