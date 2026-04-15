import { useState } from "react";
import API from "../api/axios";
import { type ResumeResult } from "../types";

const Upload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ResumeResult | null>(null);

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await API.post<ResumeResult>("/upload-resume", formData);

    setResult(res.data);
  };

  return (
    <div>
      <h2>Upload Resume</h2>

      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={handleUpload}>Upload</button>

      {result && (
        <div>
          <h3>Score: {result.score}</h3>

          <h3>Skills:</h3>
          <ul>
            {result.skills_found.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>

          <h3>Suggestions:</h3>
          <ul>
            {result.suggestions.map((sug, index) => (
              <li key={index}>{sug}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Upload;