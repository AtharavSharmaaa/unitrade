import { useTheme } from "../context/useTheme";
import {
  Sun,
  Moon,
  Home,
  Store,
  ShoppingCart,
  PlusCircle,
  User,
  Wallet,
  Sparkles,
} from "lucide-react";

function Navbar({ user, cart, currentView, setCurrentView }) {
  const { theme, toggleTheme } = useTheme();
  const cartCount = Array.isArray(cart) ? cart.length : 0;
  const userCredits =
    user?.credits !== undefined && user?.credits !== null && Number.isFinite(Number(user.credits))
      ? Number(user.credits)
      : 100;
  const isAccount = currentView === "wallet" || currentView === "account";

  return (
    <nav className="navbar">
      <button
        type="button"
        className="navbar-brand"
        onClick={() => setCurrentView("home")}
      >
        <div
          className="btn-primary"
          style={{
            padding: "8px",
            borderRadius: "var(--radius-md)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={20} />
        </div>
        <span>UniTrade</span>
      </button>

      <div className="navbar-links">
        <button
          type="button"
          className="credit-badge"
          onClick={() => setCurrentView("wallet")}
        >
          <Wallet size={16} />
          <span>{userCredits} UC</span>
        </button>

        <button
          type="button"
          className={`btn ${currentView === "home" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setCurrentView("home")}
        >
          <Home size={16} /> Home
        </button>

        <button
          type="button"
          className={`btn ${currentView === "marketplace" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setCurrentView("marketplace")}
        >
          <Store size={16} /> Market
        </button>

        <button
          type="button"
          className={`btn ${currentView === "cart" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setCurrentView("cart")}
          style={{ position: "relative" }}
        >
          <ShoppingCart size={16} /> Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>

        <button
          type="button"
          className={`btn ${currentView === "list_item" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setCurrentView("list_item")}
        >
          <PlusCircle size={16} /> List Item
        </button>

        <button
          type="button"
          className={`btn ${isAccount ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setCurrentView("wallet")}
        >
          <User size={16} /> Account
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-ghost"
          title="Toggle Theme"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;