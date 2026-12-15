import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ThemeProvider } from "./context/ThemeContext";
import AuthViews from "./components/AuthViews";
import AccountView from "./components/AccountView";
import Navbar from "./components/Navbar";
import HomeViews from "./components/HomeViews";
import MarketView from "./components/MarketView";
import ListNewView from "./components/ListNewView";
import CartView from "./components/CartView";

const renderWithTheme = (ui) => render(<ThemeProvider>{ui}</ThemeProvider>);

const mockUser = {
  id: 1,
  name: "Alex Mercer",
  username: "alex_m",
  email: "alex@university.edu",
  credits: 100,
};

const mockItems = [
  {
    id: 101,
    title: "Data Structures Book",
    description: "3rd sem notes and book",
    price: 80,
    category: "Books",
    condition: "Like New",
    location: "Hostel Block A",
    seller: "rohan",
  },
  {
    id: 102,
    title: "Scientific Calculator",
    description: "FX-991EX working condition",
    price: 300,
    category: "Electronics",
    condition: "Good",
    location: "Block B",
    seller: "priya",
  },
];

beforeEach(() => {
  vi.restoreAllMocks();
});

// first
describe("UniTrade Test Suite (2 Test Cases Per Member)", () => {
  it(" Blocks weak password on registration", () => {
    const showToast = vi.fn();
    renderWithTheme(
      <AuthViews setUser={vi.fn()} setCurrentView={vi.fn()} showToast={showToast} />
    );

    fireEvent.click(screen.getByRole("button", { name: /^register$/i }));
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. john doe/i), {
      target: { name: "registerName", value: "Alex Mercer" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. john_doe/i), {
      target: { name: "registerUsername", value: "alex_m" },
    });
    fireEvent.change(screen.getByPlaceholderText(/student@chitkara\.edu\.in/i), {
      target: { name: "registerEmail", value: "alex@university.edu" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. pass123@word/i), {
      target: { name: "password", value: "abc123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      screen.getByText(/password must be 8\+ chars/i)
    ).toBeInTheDocument();
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining("Password must be 8+ chars"),
      "error"
    );
  });

//second
  it("Adds valid Uni Credits to user wallet", async () => {
    const setUser = vi.fn();
    const showToast = vi.fn();
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true });

    renderWithTheme(
      <AccountView
        user={mockUser}
        setUser={setUser}
        items={mockItems}
        setCurrentView={vi.fn()}
        showToast={showToast}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/enter uc amount/i), {
      target: { value: "50" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add credits/i }));

    await waitFor(() => {
      expect(setUser).toHaveBeenCalledWith({ ...mockUser, credits: 150 });
      expect(showToast).toHaveBeenCalledWith("Added 50 UC to your account!", "success");
    });
  });

//   third
  it("Shows UC balance, cart badge count, and navigates tabs", () => {
    const setCurrentView = vi.fn();
    renderWithTheme(
      <Navbar
        user={mockUser}
        cart={[mockItems[0]]}
        currentView="home"
        setCurrentView={setCurrentView}
      />
    );

    expect(screen.getByText("100 UC")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /market/i }));
    expect(setCurrentView).toHaveBeenCalledWith("marketplace");
  });

//   fourth
  it("Displays user greeting and triggers CTA navigation", () => {
    const setCurrentView = vi.fn();
    renderWithTheme(<HomeViews user={mockUser} setCurrentView={setCurrentView} />);

    expect(screen.getByText(/welcome back,/i)).toBeInTheDocument();
    expect(screen.getByText(/alex_m/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /list an item/i }));
    expect(setCurrentView).toHaveBeenCalledWith("list_item");
  });

  //Fifth
  it("Filters listings by search query and adds item to cart", () => {
    const setCart = vi.fn();
    const showToast = vi.fn();

    renderWithTheme(
      <MarketView
        items={mockItems}
        itemsLoading={false}
        itemsError={null}
        cart={[]}
        setCart={setCart}
        user={mockUser}
        showToast={showToast}
      />
    );

    fireEvent.change(
      screen.getByPlaceholderText(/search items by name or description/i),
      { target: { value: "Calculator" } }
    );

    expect(screen.getByText("Scientific Calculator")).toBeInTheDocument();
    expect(screen.queryByText("Data Structures Book")).not.toBeInTheDocument();

    const addButtons = screen.getAllByRole("button", { name: /^add$/i });
    fireEvent.click(addButtons[0]);

    expect(setCart).toHaveBeenCalledWith([mockItems[1]]);
    expect(showToast).toHaveBeenCalledWith(
      'Added "Scientific Calculator" to cart!',
      "success"
    );
  });

  //Sixth
  it("publishes a new listing and updates items state", async () => {
    const setItems = vi.fn();
    const setCurrentView = vi.fn();
    const showToast = vi.fn();
    const createdItem = {
      id: 202,
      title: "Badminton Racket",
      description: "Lightweight frame with grip",
      price: 120,
      category: "Sports",
      condition: "Like New",
      location: "Hostel Block C",
      seller: "alex_m",
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(createdItem),
    });

    renderWithTheme(
      <ListNewView
        user={mockUser}
        setItems={setItems}
        setCurrentView={setCurrentView}
        showToast={showToast}
      />
    );

    fireEvent.change(
      screen.getByPlaceholderText(/e\.g\. data structures & algorithms book/i),
      { target: { name: "title", value: "Badminton Racket" } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/mention edition, condition, usage details/i),
      { target: { name: "description", value: "Lightweight frame with grip" } }
    );
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 50/i), {
      target: { name: "price", value: "120" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. hostel block c/i), {
      target: { name: "location", value: "Hostel Block C" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /publish to marketplace/i })
    );

    await waitFor(() => {
      expect(setItems).toHaveBeenCalled();
      expect(showToast).toHaveBeenCalledWith(
        "Item listed successfully in Marketplace!",
        "success"
      );
      expect(setCurrentView).toHaveBeenCalledWith("marketplace");
    });
  });

  //Seventh
  it("Blocks checkout and shows warning when balance is too low", () => {
    renderWithTheme(
      <CartView
        user={{ ...mockUser, credits: 100 }}
        setUser={vi.fn()}
        cart={[mockItems[1]]}
        setCart={vi.fn()}
        items={mockItems}
        setItems={vi.fn()}
        setCurrentView={vi.fn()}
        showToast={vi.fn()}
      />
    );

    expect(screen.getByText(/balance too low/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /checkout & pay/i })).toBeDisabled();
  });

  //Eighth
  it("Deducts credits and clears cart on valid checkout", async () => {
    const setUser = vi.fn();
    const setCart = vi.fn();
    const setItems = vi.fn();
    const setCurrentView = vi.fn();
    const showToast = vi.fn();
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true });

    renderWithTheme(
      <CartView
        user={{ ...mockUser, credits: 200 }}
        setUser={setUser}
        cart={[mockItems[0]]}
        setCart={setCart}
        items={mockItems}
        setItems={setItems}
        setCurrentView={setCurrentView}
        showToast={showToast}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /checkout & pay/i }));

    await waitFor(() => {
      expect(setUser).toHaveBeenCalledWith({ ...mockUser, credits: 120 });
      expect(setCart).toHaveBeenCalledWith([]);
      expect(showToast).toHaveBeenCalledWith(
        "Purchase successful! Items are yours.",
        "success"
      );
      expect(setCurrentView).toHaveBeenCalledWith("home");
    });
  });
});