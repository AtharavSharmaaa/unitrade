import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar";

const AuthViews = lazy(() => import("./components/AuthViews"));
const HomeViews = lazy(() => import("./components/HomeViews"));
const MarketView = lazy(() => import("./components/MarketView"));
const ListNewView = lazy(() => import("./components/ListNewView"));
const CartView = lazy(() => import("./components/CartView"));
const AccountView = lazy(() => import("./components/AccountView"));

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function getStoredUser() {
  try {
    const saved = localStorage.getItem("unitrade_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("unitrade_user");
    return null;
  }
}

function MainApp() {
  const [user, setUser] = useState(getStoredUser);
  const [currentView, setCurrentView] = useState(() =>
    getStoredUser() ? "home" : "auth"
  );
  const [cart, setCart] = useState([]);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchItems = useCallback(async () => {
    setItemsLoading(true);
    setItemsError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/items`);
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItemsError(err.message || "Could not load marketplace items.");
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!user) {
        await Promise.resolve();
        if (!active) return;
        setItems([]);
        setCart([]);
        return;
      }
      await fetchItems();
    })();
    return () => {
      active = false;
    };
  }, [user, fetchItems]);

  const handleSetUser = useCallback((newUser) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem("unitrade_user", JSON.stringify(newUser));
      setCurrentView((prev) => (prev === "auth" ? "home" : prev));
    } else {
      localStorage.removeItem("unitrade_user");
      setCart([]);
      setItems([]);
      setCurrentView("auth");
    }
  }, []);

  const navigateTo = useCallback(
    (nextView) => setCurrentView(user || nextView === "auth" ? nextView : "auth"),
    [user]
  );

  const renderView = () => {
    if (!user) {
      return (
        <AuthViews
          setUser={handleSetUser}
          setCurrentView={navigateTo}
          showToast={showToast}
          apiBaseUrl={API_BASE_URL}
        />
      );
    }

    switch (currentView) {
      case "marketplace":
        return (
          <MarketView
            items={items}
            setItems={setItems}
            itemsLoading={itemsLoading}
            itemsError={itemsError}
            onRetryFetch={fetchItems}
            cart={cart}
            setCart={setCart}
            user={user}
            showToast={showToast}
          />
        );
      case "list_item":
        return (
          <ListNewView
            user={user}
            setItems={setItems}
            setCurrentView={navigateTo}
            showToast={showToast}
            apiBaseUrl={API_BASE_URL}
          />
        );
      case "cart":
        return (
          <CartView
            user={user}
            setUser={handleSetUser}
            cart={cart}
            setCart={setCart}
            items={items}
            setItems={setItems}
            setCurrentView={navigateTo}
            showToast={showToast}
            apiBaseUrl={API_BASE_URL}
          />
        );
      case "account":
      case "wallet":
        return (
          <AccountView
            user={user}
            setUser={handleSetUser}
            items={items}
            setCurrentView={navigateTo}
            showToast={showToast}
            apiBaseUrl={API_BASE_URL}
          />
        );
      case "auth":
      case "home":
      default:
        return <HomeViews user={user} setCurrentView={navigateTo} />;
    }
  };

  return (
    <div className="app-container">
      {user && (
        <Navbar
          user={user}
          cart={cart}
          currentView={currentView}
          setCurrentView={navigateTo}
        />
      )}
      <main className="main-content">
        <Suspense fallback={<div style={{ color: "var(--text-muted)" }}>Loading view...</div>}>
          {renderView()}
        </Suspense>
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            padding: "12px 20px",
            borderRadius: "8px",
            background: toast.type === "error" ? "#ef4444" : "#10b981",
            color: "#fff",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            zIndex: 9999,
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}