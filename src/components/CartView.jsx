import { useState, useMemo } from "react";
import { ShoppingCart, Trash2, ArrowRight, AlertCircle } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80";

function CartView({
  user,
  setUser,
  cart,
  setCart,
  items,
  setItems,
  setCurrentView,
  showToast,
  apiBaseUrl = "http://localhost:5000",
}) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const safeCart = useMemo(() => (Array.isArray(cart) ? cart : []), [cart]);
  const safeItems = useMemo(() => (Array.isArray(items) ? items : []), [items]);
  const currentCredits =
    user?.credits !== undefined && user?.credits !== null && Number.isFinite(Number(user.credits))
      ? Number(user.credits)
      : 100;

  const totalCost = useMemo(
    () => safeCart.reduce((sum, item) => sum + (Number(item?.price) || 0), 0),
    [safeCart]
  );
  const hasInsufficientFunds = currentCredits < totalCost;

  const handleRemoveFromCart = (id) => {
    setCart?.(safeCart.filter((item) => item.id !== id));
    showToast?.("Item removed from cart");
  };

  const handleCheckout = async () => {
    if (safeCart.length === 0 || hasInsufficientFunds || isCheckingOut) return;
    setIsCheckingOut(true);
    const nextCredits = currentCredits - totalCost;
    const cartItemIds = new Set(safeCart.map((c) => c.id));

    try {
      await Promise.all(
        safeCart
          .filter((c) => c?.id != null)
          .map((c) => fetch(`${apiBaseUrl}/items/${c.id}`, { method: "DELETE" }).catch(() => null))
      );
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
      setItems?.(safeItems.filter((item) => !cartItemIds.has(item.id)));
      setCart?.([]);
      showToast?.("Purchase successful! Items are yours.", "success");
      setCurrentView?.("home");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "24px", fontWeight: 800 }}>
        Your Cart
      </h2>

      {safeCart.length === 0 ? (
        <div
          className="auth-card"
          style={{ maxWidth: "100%", textAlign: "center", padding: "60px 20px" }}
        >
          <ShoppingCart
            size={48}
            style={{ opacity: 0.2, margin: "0 auto 16px auto", display: "block" }}
          />
          <h3 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>
            Your cart is empty
          </h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCurrentView?.("marketplace")}
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div>
          {safeCart.map((item, idx) => (
            <div key={item.id ?? `${item.title}-${idx}`} className="cart-item">
              <img
                src={item.image || FALLBACK_IMAGE}
                alt={item.title}
                className="cart-item-img"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_IMAGE) {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "4px" }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  Sold by: @{item.seller || "student"}
                </p>
              </div>
              <div
                style={{
                  fontWeight: 700,
                  color: "var(--primary)",
                  fontSize: "1.1rem",
                  minWidth: "80px",
                  textAlign: "right",
                }}
              >
                {Number(item.price) || 0} UC
              </div>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleRemoveFromCart(item.id)}
                disabled={isCheckingOut}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          <div className="cart-summary">
            <div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "4px" }}>
                Total Cost
              </p>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                {totalCost} UC
              </h3>
              <p
                style={{
                  color: hasInsufficientFunds ? "var(--error)" : "var(--text-muted)",
                  fontSize: "0.85rem",
                  marginTop: "4px",
                }}
              >
                Available Balance: {currentCredits} UC
              </p>
              {hasInsufficientFunds && (
                <p
                  style={{
                    color: "var(--error)",
                    fontSize: "0.8rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    marginTop: "4px",
                  }}
                >
                  <AlertCircle size={14} /> Balance too low. Please top up in your account.
                </p>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCheckout}
              disabled={hasInsufficientFunds || isCheckingOut}
              style={{ padding: "14px 24px" }}
            >
              {isCheckingOut ? "Processing..." : <>Checkout &amp; Pay <ArrowRight size={18} /></>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartView;