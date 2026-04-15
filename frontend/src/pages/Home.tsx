import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "calc(100vh - 56px)",
        background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
        color: "white",
      }}
    >
      {/* 🔥 HERO SECTION */}
      <div
  className="container text-center d-flex flex-column justify-content-center align-items-center fade-in"
  style={{ minHeight: "80vh" }}
>
        <h1 className="display-3 fw-bold mb-3">
          AI Resume Analyzer 🚀
        </h1>

        <p className="lead mb-4" style={{ maxWidth: "700px" }}>
          Analyze your resume using AI, discover missing skills, and track your job applications — all in one powerful platform.
        </p>

        {/* 🔥 CTA BUTTONS */}
        <div>
          <button
              className="btn btn-light btn-lg me-3 fw-bold btn-animated"
              onClick={() => navigate("/login")}
            >
              Get Started
            </button>

            <button
              className="btn btn-outline-light btn-lg btn-animated"
              onClick={() => navigate("/signup")}
            >
              Signup
          </button>
        </div>
      </div>

      {/* 🔥 FEATURES SECTION */}
      <div className="container pb-5">
        <div className="row text-center">

          <div className="col-md-4 mb-4">
            <div
              className="p-4 h-100 card-hover"
              style={{
                borderRadius: "20px",
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
              }}
            >
              <h4>📄 Smart Resume Analysis</h4>
              <p>
                Extract skills, detect gaps, and improve your resume instantly using AI.
              </p>
            </div>
          </div>

          <div className="col-md-4 mb-4">
            <div
              className="p-4 h-100 card-hover"
              style={{
                borderRadius: "20px",
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
              }}
            >
              <h4>🤖 AI Suggestions</h4>
              <p>
                Get intelligent recommendations powered by LLM to boost your chances.
              </p>
            </div>
          </div>

          <div className="col-md-4 mb-4">
            <div
              className="p-4 h-100 card-hover"
              style={{
                borderRadius: "20px",
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
              }}
            >
              <h4>💼 Job Tracker</h4>
              <p>
                Track applications, interviews, and progress in one clean dashboard.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;