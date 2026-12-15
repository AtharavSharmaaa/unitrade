import { useMemo } from "react";
import { MapPin, ShoppingCart, Handshake } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80";

function ItemCard({ item, user, variant, onClick, onAddToCart, onTrade }) {
  const cardEvents = useMemo(
    () =>
      onClick && item
        ? {
            role: "button",
            tabIndex: 0,
            onClick: () => onClick(item),
            onKeyDown: (e) =>
              (e.key === "Enter" || e.key === " ") && onClick(item),
            style: { cursor: "pointer" },
          }
        : { style: { cursor: "default" } },
    [onClick, item]
  );

  if (!item) return null;

  const sellerName = item.seller || "Unknown";
  const price = Number.isFinite(Number(item.price)) ? Number(item.price) : 0;
  const isOwn = Boolean(
    user && [user.username, user.name].filter(Boolean).includes(sellerName)
  );

  return (
    <div className="item-card" {...cardEvents}>
      {item.image && (
        <img
          src={item.image}
          alt={item.title}
          className="item-image"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />
      )}
      <div className="item-content">
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
          {item.category && <span className="tag tag-category">{item.category}</span>}
          {item.condition && <span className="tag tag-condition">{item.condition}</span>}
        </div>
        <h3 className="item-title">{item.title}</h3>
        <p className="item-desc" style={{ marginBottom: "12px" }}>
          {item.desc || item.description}
        </p>

        <div className="item-location" style={{ marginBottom: "auto" }}>
          <MapPin size={16} color="var(--primary)" />
          {item.location || "Campus"}
        </div>

        {variant === "market" && (
          <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, padding: "10px" }}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart?.(item);
              }}
            >
              <ShoppingCart size={16} /> Add to Cart
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ flex: 1, padding: "10px", border: "1px solid var(--border)" }}
              onClick={(e) => {
                e.stopPropagation();
                onTrade?.(item);
              }}
            >
              <Handshake size={16} /> Trade
            </button>
          </div>
        )}

        <div className="item-footer" style={{ marginTop: "16px" }}>
          <div
            style={{
              fontWeight: 800,
              color: "var(--primary)",
              fontSize: "1.25rem",
            }}
          >
            {price} UC
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "0.85rem",
              color: "var(--text-muted)",
            }}
          >
            <div
              style={{
                width: "24px",
                height: "24px",
                background: "var(--primary-light)",
                color: "var(--primary)",
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: "bold",
              }}
            >
              {sellerName.charAt(0).toUpperCase()}
            </div>
            {sellerName} {variant === "market" && isOwn ? "(You)" : ""}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ItemCard;