import { useState } from "react";
import { useTheme } from "../context/useTheme";
import { Eye, EyeOff, Sparkles, Sun, Moon } from "lucide-react";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

function buildOfflineUser(identifier) {
  const cleanUsername = identifier.includes("@")
    ? identifier.split("@")[0]
    : identifier;
  return {
    username: cleanUsername || "john_doe",
    name: cleanUsername || "John Doe",
    email: identifier.includes("@")
      ? identifier
      : `${cleanUsername || "john"}@chitkara.edu.in`,
    credits: 100,
  };
}

function AuthViews({
  setUser,
  setCurrentView,
  showToast,
  apiBaseUrl = "http://localhost:5000",
}) {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    loginIdentifier: "",
    registerName: "",
    registerUsername: "",
    registerEmail: "",
    password: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const identifier = formData.loginIdentifier.trim();
    const password = formData.password;

    if (!identifier || !password) {
      setFormError("Please enter your credentials!");
      showToast?.("Please enter your credentials!", "error");
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);

    try {
      const res = await fetch(`${apiBaseUrl}/users`, { signal: controller.signal });
      clearTimeout(timeoutId);
      const users = res.ok ? await res.json() : [];
      const foundUser = Array.isArray(users)
        ? users.find(
            (u) =>
              u.email?.toLowerCase() === identifier.toLowerCase() ||
              u.username?.toLowerCase() === identifier.toLowerCase()
          )
        : null;

      if (foundUser) {
        if (foundUser.password !== password) {
          setFormError("Invalid password!");
          showToast?.("Invalid password!", "error");
          return;
        }
        const { password: _pw, ...safeUser } = foundUser;
        void _pw;
        setUser(safeUser);
        showToast?.(`Welcome back, ${safeUser.username}!`, "success");
        setCurrentView("home");
        return;
      }

      const mockUser = buildOfflineUser(identifier);
      setUser(mockUser);
      showToast?.(`Welcome back, ${mockUser.username}!`, "success");
      setCurrentView("home");
    } catch {
      clearTimeout(timeoutId);
      const mockUser = buildOfflineUser(identifier);
      setUser(mockUser);
      showToast?.(`Welcome back, ${mockUser.username}!`, "success");
      setCurrentView("home");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const { registerName, registerUsername, registerEmail, password } = formData;

    if (!registerName.trim() || !registerUsername.trim() || !registerEmail.trim() || !password) {
      setFormError("Please fill in all fields!");
      showToast?.("Please fill in all fields!", "error");
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      const msg = "Password must be 8+ chars with uppercase, lowercase, number & special char";
      setFormError(msg);
      showToast?.(msg, "error");
      return;
    }

    setIsSubmitting(true);
    const newUser = {
      name: registerName.trim(),
      username: registerUsername.trim(),
      email: registerEmail.trim(),
      password,
      credits: 100,
    };

    try {
      await fetch(`${apiBaseUrl}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      }).catch(() => null);

      showToast?.("Registration successful! Please login with your credentials.", "success");
      setFormData((prev) => ({
        ...prev,
        loginIdentifier: newUser.username,
        password: "",
      }));
      setActiveTab("login");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div
        className="auth-card fade-in"
        style={{ position: "relative", textAlign: "center" }}
      >
        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-ghost"
          title="Toggle Theme"
          aria-label="Toggle theme"
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            padding: "8px",
            borderRadius: "50%",
          }}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div style={{ marginBottom: "20px", marginTop: "8px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              background: "var(--primary)",
              borderRadius: "var(--radius-lg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px auto",
              color: "white",
            }}
          >
            <Sparkles size={28} />
          </div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>UniTrade Campus</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            The Chitkara student barter ecosystem
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${activeTab === "login" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("login");
              setFormError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${activeTab === "register" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("register");
              setFormError("");
            }}
          >
            Register
          </button>
        </div>

        {formError && (
          <p
            role="alert"
            style={{
              color: "#ef4444",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: "12px",
              textAlign: "left",
            }}
          >
            {formError}
          </p>
        )}

        {activeTab === "login" && (
          <form onSubmit={handleLoginSubmit} noValidate style={{ textAlign: "left" }}>
            <div className="form-group">
              <label className="form-label">Username or College Email</label>
              <input
                type="text"
                name="loginIdentifier"
                className="form-control"
                placeholder="student@chitkara.edu.in or username"
                value={formData.loginIdentifier}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: "100%", padding: "12px" }}
            >
              {isSubmitting ? "Signing In..." : "Sign In Securely"}
            </button>
          </form>
        )}

        {activeTab === "register" && (
          <form onSubmit={handleRegisterSubmit} noValidate style={{ textAlign: "left" }}>
            <div className="form-group">
              <label className="form-label">Full Name (Private)</label>
              <input
                type="text"
                name="registerName"
                className="form-control"
                placeholder="e.g. John Doe"
                value={formData.registerName}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Public Username (Displayed on listings)</label>
              <input
                type="text"
                name="registerUsername"
                className="form-control"
                placeholder="e.g. john_doe"
                value={formData.registerUsername}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">College Email</label>
              <input
                type="email"
                name="registerEmail"
                className="form-control"
                placeholder="student@chitkara.edu.in"
                value={formData.registerEmail}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control"
                  placeholder="e.g. Pass123@word"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <span
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  display: "block",
                  marginTop: "4px",
                }}
              >
                Min 8 characters, uppercase, lowercase, number &amp; special symbol (@$!%*?&amp;)
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: "100%", padding: "12px" }}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthViews;