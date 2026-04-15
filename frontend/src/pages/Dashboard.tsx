import { useState } from "react";
import API from "../api/axios";
import type { ResumeResult } from "../types";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ResumeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Only PDF files allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("File must be less than 2MB");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post<ResumeResult>("/upload-resume", formData);
      console.log("API RESPONSE 👉", res.data); // 🔥 ADD THIS
      setResult(res.data);

      toast.success("Resume analyzed successfully 🚀");
    } catch {
      toast.error("Failed to analyze resume");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 56px)",
        background: "linear-gradient(135deg, #1e3c72, #2a5298)",
        padding: "30px",
      }}
    >
      <div className="container text-white">

        {/* HEADER */}
        <h2 className="text-center mb-5 fw-bold">
          AI Resume Dashboard 🚀
        </h2>

        {/* UPLOAD */}
        <div
          className="p-4 mb-4 shadow"
          style={{
            borderRadius: "20px",
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(10px)",
          }}
        >
          <h5>Upload Resume</h5>

          <input
            type="file"
            className="form-control mb-2"
            onChange={handleFileChange}
          />

          {file && (
            <p className="small text-light">
              Selected: <strong>{file.name}</strong>
            </p>
          )}

          <button
            className="btn btn-light fw-bold d-flex align-items-center justify-content-center mt-2"
            onClick={handleUpload}
            disabled={loading || !file}
          >
            {loading && (
              <div className="spinner-border spinner-border-sm me-2"></div>
            )}
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </div>

        {/* RESULTS */}
        {result && (
          <>
            <div className="row">

              {/* SCORE */}
              <div className="col-md-4 mb-4">
                <div className="p-4 text-center shadow glass-card">
                  <h5>Score</h5>
                  <h1 className="fw-bold">{result.score}</h1>

                  <div className="progress mt-3" style={{ height: "10px" }}>
                    <div
                      className="progress-bar bg-success"
                      style={{
                        width: `${result.score}%`,
                        transition: "width 1s ease-in-out",
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* SKILLS */}
              <div className="col-md-4 mb-4">
                <div className="p-4 shadow glass-card">
                  <h5>Skills</h5>

                  <div>
                    {result.skills_found.map((s, i) => (
                      <span
                        key={i}
                        className="badge bg-light text-dark me-2 mb-2"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* SUGGESTIONS */}
              <div className="col-md-4 mb-4">
                <div className="p-4 shadow glass-card">
                  <h5>Suggestions</h5>
                  <ul>
                    {result.suggestions.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>

            {/* 🔥 LLM OUTPUT FIXED */}
            {result.llm_output && (
              <div className="p-4 mt-4 shadow"
                style={{
                  borderRadius: "20px",
                  background: "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <h5>AI Analysis</h5>

                {/* 🔥 LLM Skills */}
                <h6 className="mt-3">AI Skills</h6>
                <div>
                  {result.llm_output.skills?.map((s: string, i: number) => (
                    <span key={i} className="badge bg-warning text-dark me-2 mb-2">
                      {s}
                    </span>
                  ))}
                </div>

                {/* 🔥 LLM Suggestions */}
                <h6 className="mt-3">AI Suggestions</h6>
                <ul>
                  {result.llm_output.suggestions?.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      {/* 🔥 EXTRA CSS */}
      <style>{`
        .glass-card {
          border-radius: 20px;
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;