import { useState, useMemo } from "react";
import { Wallet, Plus, LogOut } from "lucide-react";

function AccountView({
  user,
  setUser,
  items = [],
  setCurrentView,
  showToast,
  apiBaseUrl = "http://localhost:5000",
}) {
  const [topUpAmount, setTopUpAmount] = useState("");
  const [formError, setFormError] = useState("");
  const currentCredits =
    user?.credits !== undefined && user?.credits !== null && Number.isFinite(Number(user.credits))
      ? Number(user.credits)
      : 100;

  const userListingsCount = useMemo(
    () =>
      Array.isArray(items) && user
        ? items.filter((i) => i?.seller === user.username || i?.seller === user.name).length
        : 0,
    [items, user]
  );

  const handleTopUp = async (e) => {
    e.preventDefault();
    const amount = Number(topUpAmount);
    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
      setFormError("Enter a valid amount");
      showToast?.("Enter a valid amount", "error");
      return;
    }
    const nextCredits = currentCredits + amount;
    if (user?.id) {
      await fetch(`${apiBaseUrl}/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credits: nextCredits }),
      }).catch(() => null);
    }
    if (setUser && user) {
      setUser({ ...user, credits: nextCredits });
    }
    setTopUpAmount("");
    setFormError("");
    showToast?.(`Added ${amount} UC to your account!`, "success");
  };

  const handleLogout = () => {
    setUser?.(null);
    setCurrentView?.("auth");
    showToast?.("Logged out successfully");
  };

  const displayName = user?.username || user?.name || "Student";

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "24px" }}>
        Account Settings
      </h2>

      <div
        className="auth-card"
        style={{ maxWidth: "100%", marginBottom: "20px", padding: "24px" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                minWidth: "56px",
                background: "var(--primary)",
                color: "white",
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "1.5rem",
                fontWeight: 700,
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>{displayName}</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                {user?.email || "student@chitkara.edu.in"}
              </p>
            </div>
          </div>
          <span style={{ color: "var(--text-muted)", fontSize: "0.9rem", fontWeight: 600 }}>
            {userListingsCount} Listings
          </span>
        </div>
      </div>

      <div
        className="auth-card"
        style={{ maxWidth: "100%", marginBottom: "20px", padding: "24px" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
          <Wallet size={20} style={{ color: "var(--primary)" }} />
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Uni Credits Wallet</h3>
        </div>
        <p
          style={{
            fontSize: "2rem",
            fontWeight: 800,
            color: "var(--primary)",
            marginBottom: "16px",
          }}
        >
          {currentCredits}{" "}
          <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>
            UC Available
          </span>
        </p>

        <form onSubmit={handleTopUp} noValidate style={{ display: "flex", gap: "10px" }}>
          <input
            type="number"
            className="form-control"
            placeholder="Enter UC amount (e.g. 500)"
            value={topUpAmount}
            onChange={(e) => {
              setTopUpAmount(e.target.value);
              setFormError("");
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ whiteSpace: "nowrap" }}
          >
            <Plus size={16} /> Add Credits
          </button>
        </form>
        {formError && (
          <p role="alert" style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "8px", fontWeight: 600 }}>
            {formError}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="btn btn-danger"
        style={{ width: "100%", justifyContent: "center", padding: "12px" }}
      >
        <LogOut size={16} /> Logout
      </button>
    </div>
  );
}

export default AccountView;