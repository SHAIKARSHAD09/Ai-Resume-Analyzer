import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
      <span
        className="navbar-brand fw-bold"
        style={{ cursor: "pointer" }}
        onClick={() => navigate("/")}
      >
        AI Resume Analyzer
      </span>

      <div className="ms-auto">
        {!token ? (
          <>
            <button
              className="btn btn-outline-light me-2"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
            <button
            className="btn btn-primary"
            onClick={() => navigate("/signup")}
            >
            Signup
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-outline-light me-2"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </button>
            <button
              className="btn btn-outline-info me-2"
              onClick={() => navigate("/jobs")}
            >
              Jobs
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                localStorage.removeItem("token");
                navigate("/");
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;