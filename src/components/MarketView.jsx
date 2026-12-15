import { useState, useMemo, useCallback } from "react";
import {
  ShoppingCart,
  MapPin,
  MessageSquare,
  X,
  Send,
  Search,
  RefreshCw,
} from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80";
const CATEGORIES = ["All", "Books", "Electronics", "Sports", "Hostel"];

function MarketView({
  items,
  itemsLoading,
  itemsError,
  onRetryFetch,
  cart,
  setCart,
  user,
  showToast,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedItemForTrade, setSelectedItemForTrade] = useState(null);
  const [tradeMessage, setTradeMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  const safeItems = useMemo(() => (Array.isArray(items) ? items : []), [items]);
  const safeCart = useMemo(() => (Array.isArray(cart) ? cart : []), [cart]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = safeItems.filter((item) => {
      const catOk =
        selectedCategory === "All" ||
        (item?.category || "").toLowerCase() === selectedCategory.toLowerCase();
      if (!catOk) return false;
      if (!q) return true;
      return [item?.title, item?.description, item?.location, item?.seller]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    if (sortBy === "price-low") {
      return [...list].sort((a, b) => (Number(a?.price) || 0) - (Number(b?.price) || 0));
    }
    if (sortBy === "price-high") {
      return [...list].sort((a, b) => (Number(b?.price) || 0) - (Number(a?.price) || 0));
    }
    return list;
  }, [safeItems, selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = useCallback(
    (item) => {
      if (safeCart.some((c) => c.id === item.id)) {
        showToast?.("Item is already in your cart!", "error");
        return;
      }
      setCart?.([...safeCart, item]);
      showToast?.(`Added "${item.title}" to cart!`, "success");
    },
    [safeCart, setCart, showToast]
  );

  const openTradeModal = useCallback((item) => {
    setSelectedItemForTrade(item);
    setChatMessages([
      {
        id: "init",
        sender: item.seller || "Seller",
        text: `Hi! Interested in my ${item.title}? Let's discuss the trade.`,
      },
    ]);
  }, []);

  const sendTradeMessage = (e) => {
    e.preventDefault();
    if (!tradeMessage.trim()) return;
    const me = user?.username || user?.name || "You";
    setChatMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: me, text: tradeMessage.trim() },
    ]);
    setTradeMessage("");
    showToast?.("Trade offer message sent to seller!", "success");
  };

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Campus Marketplace</h2>
        <p style={{ color: "var(--text-muted)" }}>
          Explore and trade items within Chitkara student community
        </p>
      </div>

      <div
        className="auth-card"
        style={{
          maxWidth: "100%",
          padding: "16px 20px",
          marginBottom: "24px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="search"
            className="form-control"
            placeholder="Search items by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: "36px" }}
          />
        </div>

        <select
          className="form-control"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{ width: "auto", minWidth: "150px" }}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ width: "auto", minWidth: "145px" }}
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
      </div>

      {itemsLoading && safeItems.length === 0 && (
        <div className="auth-card" style={{ maxWidth: "100%", textAlign: "center", padding: "48px 20px" }}>
          <p style={{ color: "var(--text-muted)" }}>Loading listings...</p>
        </div>
      )}

      {!itemsLoading && itemsError && safeItems.length === 0 && (
        <div className="auth-card" role="alert" style={{ maxWidth: "100%", textAlign: "center", padding: "48px 20px" }}>
          <h3 style={{ marginBottom: "8px" }}>Could not load listings</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "16px" }}>{itemsError}</p>
          {onRetryFetch && (
            <button type="button" className="btn btn-primary" onClick={onRetryFetch}>
              <RefreshCw size={16} /> Retry
            </button>
          )}
        </div>
      )}

      {!itemsLoading && !itemsError && filteredItems.length === 0 && (
        <div className="auth-card" style={{ maxWidth: "100%", textAlign: "center", padding: "60px 20px" }}>
          <Search size={44} style={{ opacity: 0.25, margin: "0 auto 14px" }} />
          <h3 style={{ fontSize: "1.2rem", marginBottom: "6px" }}>No items found</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "18px" }}>
            Try adjusting your search or filters to find what you&apos;re looking for.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setSortBy("newest");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {filteredItems.length > 0 && (
        <div className="item-grid">
          {filteredItems.map((item, idx) => (
            <div key={item.id ?? `${item.title}-${idx}`} className="item-card">
              <img
                src={item.image || FALLBACK_IMAGE}
                alt={item.title}
                className="item-image"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_IMAGE) {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
              />
              <div className="item-content">
                <div style={{ display: "flex", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                  {item.category && <span className="tag tag-category">{item.category}</span>}
                  {item.condition && <span className="tag tag-condition">{item.condition}</span>}
                </div>
                <h3 className="item-title">{item.title}</h3>
                <p className="item-desc">{item.description}</p>
                <div className="item-location">
                  <MapPin size={14} /> {item.location} · @{item.seller || "student"}
                </div>
                <div className="item-footer">
                  <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)" }}>
                    {Number(item.price) || 0} UC
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="button" className="btn btn-ghost" onClick={() => openTradeModal(item)}>
                      <MessageSquare size={14} /> Trade
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => handleAddToCart(item)}>
                      <ShoppingCart size={14} /> Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedItemForTrade && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Trade Offer</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedItemForTrade(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div
              className="form-group"
              style={{
                height: "200px",
                overflowY: "auto",
                background: "var(--bg-main)",
                padding: "12px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
              }}
            >
              {chatMessages.map((msg) => {
                const isMe = msg.sender === (user?.username || user?.name || "You");
                return (
                  <div
                    key={msg.id}
                    style={{ textAlign: isMe ? "right" : "left", marginBottom: "8px" }}
                  >
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "block" }}>
                      {msg.sender}
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        background: isMe ? "var(--primary)" : "#e5e7eb",
                        color: isMe ? "white" : "black",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        fontSize: "0.9rem",
                      }}
                    >
                      {msg.text}
                    </span>
                  </div>
                );
              })}
            </div>
            <form onSubmit={sendTradeMessage} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                className="form-control"
                placeholder="Propose a trade..."
                value={tradeMessage}
                onChange={(e) => setTradeMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketView;