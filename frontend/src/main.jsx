import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  ShoppingBag,
  UtensilsCrossed,
  Leaf,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  LayoutDashboard,
  Package,
  Users,
  ChartNoAxesCombined,
  LogOut,
  Search,
  Menu as MenuIcon,
  Clock3,
  MapPin,
  CheckCircle2,
  ChefHat,
  UserRound,
  X,
} from "lucide-react";
import api from "./api";
import "./style.css";
const money = (n) => `₹${Number(n || 0).toFixed(2)}`;
const imgFallback =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=85";
function App() {
  const [me, setMe] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const refresh = async () => {
    if (localStorage.getItem("access"))
      try {
        const r = await api.get("auth/me/");
        setMe(r.data);
        const c = await api.get("cart/");
        setCartCount(c.data.items.reduce((s, x) => s + x.quantity, 0));
      } catch {
        setMe(null);
      }
  };
  useEffect(() => {
    refresh();
  }, [loc.pathname]);
  const notify = (t) => {
    setToast(t);
    setTimeout(() => setToast(""), 2600);
  };
  const logout = () => {
    localStorage.clear();
    setMe(null);
    setCartCount(0);
    nav("/");
    notify("You have been signed out");
  };
  return (
    <>
      <Header me={me} count={cartCount} logout={logout} />
      <Routes>
        <Route
          path="/"
          element={<Home me={me} refresh={refresh} notify={notify} />}
        />
        <Route
          path="/login"
          element={<Auth mode="login" refresh={refresh} notify={notify} />}
        />
        <Route
          path="/register"
          element={<Auth mode="register" refresh={refresh} notify={notify} />}
        />
        <Route
          path="/menu"
          element={<Menu me={me} refresh={refresh} notify={notify} />}
        />
        <Route
          path="/cart"
          element={<Cart refresh={refresh} notify={notify} />}
        />
        <Route path="/orders" element={<Orders />} />
        <Route
          path="/profile"
          element={<Profile me={me} refresh={refresh} notify={notify} />}
        />
        <Route path="/admin" element={<Admin me={me} notify={notify} />} />
        <Route
          path="*"
          element={<Home me={me} refresh={refresh} notify={notify} />}
        />
      </Routes>
      <Footer />
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
    </>
  );
}
function Header({ me, count, logout }) {
  return (
    <header className="header">
      <Link to="/" className="brand">
        <span className="brand-icon">
          <UtensilsCrossed size={20} />
        </span>
        <span>
          TVK
          <small>GOOD FOOD</small>
        </span>
      </Link>
      <nav>
        <Link to="/menu">Menu</Link>
        {me && me.role !== "admin" && <Link to="/orders">My orders</Link>}
        {me?.role === "admin" && <Link to="/admin">Dashboard</Link>}
      </nav>
      <div className="head-actions">
        {me ? (
          <>
            <Link to="/profile" className="profile-chip">
              <UserRound size={16} />
              {me.first_name || me.username}
            </Link>
            <Link to="/cart" className="cart-link">
              <ShoppingBag size={18} />
              <b>{count}</b>
            </Link>
            <button className="icon-btn" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <Link className="login-link" to="/login">
              Log in
            </Link>
            <Link className="btn btn-dark btn-small" to="/register">
              Join us <ArrowRight size={15} />
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
function Home({ me, refresh, notify }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> FRESHLY MADE, JUST FOR YOU
          </div>
          <h1>
            Food that feels
            <br />
            <em>like home.</em>
          </h1>
          <p>
            Thoughtfully prepared favourites, made with fresh ingredients and a
            whole lot of love. Your next delicious moment is just a click away.
          </p>
          <div className="hero-ctas">
            <Link to="/menu" className="btn btn-lime">
              Explore the menu <ArrowRight size={17} />
            </Link>
            <span className="hero-note">
              <span className="stars">★★★★★</span> Loved by food lovers
            </span>
          </div>
          <div className="hero-stats">
            <div>
              <strong>
                30<span>min</span>
              </strong>
              <small>Average delivery</small>
            </div>
            <div>
              <strong>
                100<span>%</span>
              </strong>
              <small>Fresh ingredients</small>
            </div>
            <div>
              <strong>
                4.9<span>/5</span>
              </strong>
              <small>Customer rating</small>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo" />
          <div className="floating-card">
            <span className="float-icon">✦</span>
            <div>
              <b>Made with care</b>
              <small>Fresh. Local. Delicious.</small>
            </div>
          </div>
          <div className="round-stamp">
            FRESH
            <br />
            EVERY
            <br />
            DAY
          </div>
        </div>
      </section>
      <section className="feature-strip">
        <div>
          <Leaf />
          <b>Fresh ingredients</b>
          <span>Picked with purpose</span>
        </div>
        <div>
          <ChefHat />
          <b>Made to order</b>
          <span>Always fresh, never rushed</span>
        </div>
        <div>
          <Clock3 />
          <b>Quick delivery</b>
          <span>At your doorstep soon</span>
        </div>
      </section>
      <section className="section popular">
        <div className="section-head">
          <div>
            <div className="eyebrow">A LITTLE TASTE OF JOY</div>
            <h2>
              Popular <em>picks</em>
            </h2>
          </div>
          <Link to="/menu" className="text-link">
            View full menu <ArrowRight size={16} />
          </Link>
        </div>
        <FoodGrid limit={3} refresh={refresh} notify={notify} />
      </section>
      <section className="bottom-cta">
        <div>
          <span className="eyebrow">YOUR TABLE IS WAITING</span>
          <h2>
            Good things are
            <br />
            <em>on the menu.</em>
          </h2>
        </div>
        <Link to="/menu" className="btn btn-lime">
          Order something lovely <ArrowRight size={17} />
        </Link>
      </section>
    </>
  );
}
function FoodGrid({
  limit,
  refresh,
  notify,
  admin = false,
  foods: provided,
  onEdit,
  onDelete,
}) {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(!provided);

  useEffect(() => {
    if (provided !== undefined) {
      setFoods(provided);
      setLoading(false);
      return;
    }

    api
      .get("foods/?available=true")
      .then((r) => setFoods(r.data.results || r.data))
      .catch(() => setFoods([]))
      .finally(() => setLoading(false));
  }, [provided]);

  const items = limit ? foods.slice(0, limit) : foods;
  if (loading) return <div className="loading">Preparing the menu…</div>;
  if (!items.length)
    return (
      <div className="empty">
        <UtensilsCrossed />
        <h3>Our menu is getting ready</h3>
        <p>Please check back soon.</p>
      </div>
    );
  return (
    <div className="food-grid">
      {items.map((f, i) => (
        <article className="food-card" key={f.id}>
          <div className="food-image">
            <img
              src={f.image_url || imgFallback}
              onError={(e) => (e.currentTarget.src = imgFallback)}
            />
            <span className="food-tag">{f.category_name || "Fresh pick"}</span>
            {admin && (
              <button className="edit-float" onClick={() => onEdit(f)}>
                Edit
              </button>
            )}
          </div>
          <div className="food-info">
            <div>
              <h3>{f.name}</h3>
              <p>{f.description || "Made fresh with quality ingredients."}</p>
            </div>
            <div className="food-bottom">
              <strong>{money(f.price)}</strong>
              {admin ? (
                <button
                  className="icon-btn danger"
                  onClick={() => onDelete(f.id)}
                >
                  <Trash2 size={17} />
                </button>
              ) : (
                <button
                  className="add-btn"
                  onClick={async () => {
                    if (!localStorage.getItem("access")) {
                      notify("Please log in to add items");
                      return;
                    }
                    try {
                      await api.post("cart/", { food_id: f.id });
                      await refresh();
                      notify(`${f.name} added to your cart`);
                    } catch {
                      notify("Could not add item. Please try again.");
                    }
                  }}
                >
                  <Plus size={17} />
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
function Menu({ me, refresh, notify }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [cats, setCats] = useState([]);
  const [foods, setFoods] = useState([]);
  useEffect(() => {
    api
      .get("categories/")
      .then((r) => setCats(r.data.results || r.data))
      .catch(() => {});
    api
      .get("foods/?available=true")
      .then((r) => setFoods(r.data.results || r.data))
      .catch(() => {});
  }, []);
  const filtered = foods.filter(
    (f) =>
      (cat === "All" || String(f.category) === String(cat)) &&
      f.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow">MADE FRESH, SERVED WITH LOVE</div>
        <h1>
          Our <em>menu</em>
        </h1>
        <p>Find your new favourite. Every dish is made fresh when you order.</p>
      </div>
      <div className="menu-tools">
        <div className="searchbox">
          <Search size={17} />
          <input
            placeholder="Search dishes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-pills">
          <button
            className={cat === "All" ? "active" : ""}
            onClick={() => setCat("All")}
          >
            All
          </button>
          {cats.map((c) => (
            <button
              key={c.id}
              className={String(cat) === String(c.id) ? "active" : ""}
              onClick={() => setCat(String(c.id))}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div className="menu-result">
        {filtered.length} delicious {filtered.length === 1 ? "dish" : "dishes"}
      </div>
      <FoodGrid foods={filtered} refresh={refresh} notify={notify} />
    </main>
  );
}
function Auth({ mode, refresh, notify }) {
  const login = mode === "login";
  const nav = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone: "",
    address: "",
  });
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (!login) await api.post("auth/register/", form);
      const r = await api.post("auth/token/", {
        username: form.username,
        password: form.password,
      });
      localStorage.setItem("access", r.data.access);
      localStorage.setItem("refresh", r.data.refresh);
      await refresh();
      notify(login ? "Welcome back!" : "Your account is ready!");
      nav("/menu");
    } catch (err) {
      notify(
        err.response?.data?.detail ||
          JSON.stringify(err.response?.data) ||
          "Unable to continue. Check your details.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-wrap">
      <div className="auth-art">
        <div className="auth-art-text">
          <span className="eyebrow">A SEAT AT OUR TABLE</span>
          <h2>
            Something
            <br />
            <em>delicious</em>
            <br />
            starts here.
          </h2>
          <p>Fresh food. Warm moments. A little joy in every bite.</p>
        </div>
      </div>
      <div className="auth-form">
        <div className="eyebrow">{login ? "WELCOME BACK" : "COME ON IN"}</div>
        <h1>{login ? "Good to see you." : "Create your account."}</h1>
        <p>
          {login
            ? "Log in to continue to your favourites."
            : "Join us for good food and good moments."}
        </p>
        <form onSubmit={submit}>
          {!login && (
            <div className="form-row">
              <Field
                label="First name"
                name="first_name"
                value={form.first_name}
                onChange={change}
                required
              />
              <Field
                label="Last name"
                name="last_name"
                value={form.last_name}
                onChange={change}
              />
            </div>
          )}
          <Field
            label="Username"
            name="username"
            value={form.username}
            onChange={change}
            required
          />
          <Field
            label="Email address"
            name="email"
            type="email"
            value={form.email}
            onChange={change}
            required={!login}
          />
          {!login && (
            <Field
              label="Phone number"
              name="phone"
              value={form.phone}
              onChange={change}
            />
          )}
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            required
          />
          {!login && (
            <Field
              label="Delivery address"
              name="address"
              value={form.address}
              onChange={change}
            />
          )}
          <button className="btn btn-dark full" disabled={busy}>
            {busy ? "Please wait…" : login ? "Log in" : "Create account"}{" "}
            <ArrowRight size={17} />
          </button>
        </form>
        <div className="auth-switch">
          {login ? "New around here? " : "Already have an account? "}
          <Link to={login ? "/register" : "/login"}>
            {login ? "Create an account" : "Log in"}
          </Link>
        </div>
      </div>
    </main>
  );
}
function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}
function Cart({ refresh, notify }) {
  const [cart, setCart] = useState({ items: [], total: "0" });
  const [address, setAddress] = useState("");
  const nav = useNavigate();
  const load = () =>
    api
      .get("cart/")
      .then((r) => setCart(r.data))
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);
  const update = async (id, quantity) => {
    await api.patch("cart/", { item_id: id, quantity });
    load();
    refresh();
  };
  const remove = async (id) => {
    await api.delete("cart/", { data: { item_id: id } });
    load();
    refresh();
  };
  const checkout = async () => {
    try {
      const r = await api.post("checkout/", { delivery_address: address });
      notify(`Order #${r.data.id} placed successfully`);
      await refresh();
      nav("/orders");
    } catch (e) {
      notify(e.response?.data?.detail || "Unable to place order");
    }
  };
  if (!localStorage.getItem("access")) return <NeedLogin />;
  return (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow">ALMOST THERE</div>
        <h1>
          Your <em>basket</em>
        </h1>
        <p>A few good things, all in one place.</p>
      </div>
      {!cart.items.length ? (
        <div className="empty cart-empty">
          <ShoppingBag />
          <h3>Your basket is waiting</h3>
          <p>Find something delicious to add.</p>
          <Link to="/menu" className="btn btn-dark">
            Explore menu <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.items.map((i) => (
              <div className="cart-row" key={i.id}>
                <img src={i.food.image_url || imgFallback} />
                <div className="cart-product">
                  <b>{i.food.name}</b>
                  <small>{money(i.food.price)} each</small>
                  <div className="qty">
                    <button onClick={() => update(i.id, i.quantity - 1)}>
                      <Minus size={13} />
                    </button>
                    <span>{i.quantity}</span>
                    <button onClick={() => update(i.id, i.quantity + 1)}>
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
                <strong>{money(i.subtotal)}</strong>
                <button
                  className="icon-btn danger"
                  onClick={() => remove(i.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <aside className="summary-card">
            <h3>Order summary</h3>
            <div className="summary-line">
              <span>Subtotal</span>
              <b>{money(cart.total)}</b>
            </div>
            <div className="summary-line">
              <span>Delivery</span>
              <b className="free">FREE</b>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <strong>{money(cart.total)}</strong>
            </div>
            <label className="field">
              <span>Delivery address</span>
              <textarea
                rows="3"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your complete address"
              />
            </label>
            <div className="cod-note">
              <CheckCircle2 size={16} /> Cash on delivery
            </div>
            <button className="btn btn-dark full" onClick={checkout}>
              Place order <ArrowRight size={16} />
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
function NeedLogin() {
  return (
    <main className="page-wrap">
      <div className="empty">
        <UserRound />
        <h3>Log in to continue</h3>
        <Link to="/login" className="btn btn-dark">
          Log in
        </Link>
      </div>
    </main>
  );
}
function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api
      .get("orders/")
      .then((r) => setOrders(r.data.results || r.data))
      .catch(() => {});
  }, []);
  if (!localStorage.getItem("access")) return <NeedLogin />;
  return (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow">YOUR GOOD FOOD JOURNEY</div>
        <h1>
          My <em>orders</em>
        </h1>
        <p>Every order, all in one place.</p>
      </div>
      {!orders.length ? (
        <div className="empty">
          <Package />
          <h3>No orders yet</h3>
          <Link to="/menu" className="btn btn-dark">
            Explore menu
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <article className="order-card" key={o.id}>
              <div className="order-top">
                <div>
                  <small>ORDER #{o.id}</small>
                  <h3>{new Date(o.created_at).toLocaleString()}</h3>
                </div>
                <span className={`status ${o.status}`}>
                  {o.status.replaceAll("_", " ")}
                </span>
              </div>
              <div className="order-items">
                {o.items.map((i) => (
                  <span key={i.id}>
                    {i.quantity} × {i.food_name}
                  </span>
                ))}
              </div>
              <div className="order-total">
                <span>Cash on delivery</span>
                <b>{money(o.total)}</b>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
function Profile({ me, refresh, notify }) {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
  });
  useEffect(() => {
    api
      .get("auth/me/")
      .then((r) =>
        setForm({
          first_name: r.data.first_name || "",
          last_name: r.data.last_name || "",
          email: r.data.email || "",
          phone: r.data.phone || "",
          address: r.data.address || "",
        }),
      )
      .catch(() => {});
  }, []);
  if (!localStorage.getItem("access")) return <NeedLogin />;
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.patch("auth/me/", form);
      await refresh();
      notify("Profile updated");
    } catch {
      notify("Could not update profile");
    }
  };
  return (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow">YOUR ACCOUNT</div>
        <h1>
          Your <em>profile</em>
        </h1>
      </div>
      <form className="profile-form" onSubmit={save}>
        <div className="form-row">
          <Field
            label="First name"
            name="first_name"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
          />
          <Field
            label="Last name"
            name="last_name"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          />
        </div>
        <Field
          label="Email"
          name="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Field
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <label className="field">
          <span>Address</span>
          <textarea
            rows="3"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </label>
        <button className="btn btn-dark">Save changes</button>
      </form>
    </main>
  );
}
function Admin({ me, notify }) {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cats, setCats] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [edit, setEdit] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image_url: "",
    is_available: true,
  });
  const load = async () => {
    try {
      const [s, f, o, c, u] = await Promise.all([
        api.get("admin/orders/stats/"),
        api.get("foods/"),
        api.get("admin/orders/"),
        api.get("categories/"),
        api.get("admin/customers/"),
      ]);
      setStats(s.data);
      setFoods(f.data.results || f.data);
      setOrders(o.data.results || o.data);
      setCats(c.data.results || c.data);
      setCustomers(u.data);
    } catch (e) {
      notify("Admin access required. Sign in with an admin account.");
    }
  };
  useEffect(() => {
    if (me?.role === "admin") load();
  }, [me]);
  if (!me) return <NeedLogin />;
  if (me.role !== "admin")
    return (
      <main className="page-wrap">
        <div className="empty">
          <h3>Admin access only</h3>
          <p>This dashboard is available to authorised administrators.</p>
        </div>
      </main>
    );
  const openEdit = (f) => {
    setShowEditor(true);
    setEdit(f?.id || null);
    setFoodForm(
      f
        ? {
            name: f.name,
            description: f.description,
            price: f.price,
            category: f.category || "",
            image_url: f.image_url,
            is_available: f.is_available,
          }
        : {
            name: "",
            description: "",
            price: "",
            category: cats[0]?.id || "",
            image_url: "",
            is_available: true,
          },
    );
  };
  const saveFood = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...foodForm, category: foodForm.category || null };
      if (edit) await api.patch(`foods/${edit}/`, payload);
      else await api.post("foods/", payload);
      notify(edit ? "Food updated" : "Food added");
      setEdit(null);
      setShowEditor(false);
      load();
    } catch (err) {
      notify("Save failed. Check fields and admin permissions.");
    }
  };
  const deleteFood = async (id) => {
    if (confirm("Delete this food item?")) {
      await api.delete(`foods/${id}/`);
      notify("Food item deleted");
      load();
    }
  };
  const updateStatus = async (id, status) => {
    await api.patch(`admin/orders/${id}/`, { status });
    notify("Order status updated");
    load();
  };
  return (
    <main className="admin-wrap">
      <aside className="admin-side">
        <div className="admin-brand">
          <LayoutDashboard /> Admin studio
        </div>
        {[
          ["overview", "Overview", ChartNoAxesCombined],
          ["foods", "Food menu", UtensilsCrossed],
          ["orders", "Orders", Package],
          ["customers", "Customers", Users],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            className={tab === id ? "selected" : ""}
            onClick={() => setTab(id)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </aside>
      <section className="admin-main">
        <div className="admin-top">
          <div>
            <div className="eyebrow">GATHER & GRAIN / ADMIN</div>
            <h1>
              {tab === "overview"
                ? "Good afternoon"
                : tab === "foods"
                  ? "Food menu"
                  : tab === "orders"
                    ? "Order management"
                    : "Customer details"}
            </h1>
          </div>
          <span className="admin-user">
            <UserRound size={17} /> {me.username}
          </span>
        </div>
        {tab === "overview" && (
          <>
            <div className="stat-grid">
              {[
                ["Total orders", stats.total_orders || 0, Package],
                ["Revenue", money(stats.total_revenue), ChartNoAxesCombined],
                ["Customers", stats.total_customers || 0, Users],
                ["Food items", stats.total_food_items || 0, UtensilsCrossed],
              ].map(([l, v, I]) => (
                <div className="stat-card" key={l}>
                  <span>
                    <I size={18} />
                  </span>
                  <small>{l}</small>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <div className="admin-panel">
              <div className="panel-head">
                <h3>Recent orders</h3>
                <button className="text-link" onClick={() => setTab("orders")}>
                  View all <ArrowRight size={15} />
                </button>
              </div>
              <OrderTable
                orders={stats.recent_orders || []}
                onStatus={updateStatus}
              />
            </div>
          </>
        )}
        {tab === "foods" && (
          <div className="admin-panel">
            <div className="panel-head">
              <h3>Menu items</h3>
              <button
                className="btn btn-dark btn-small"
                onClick={() => openEdit(null)}
              >
                <Plus size={15} /> Add food
              </button>
            </div>
            {showEditor ? (
              <form className="food-editor" onSubmit={saveFood}>
                <h3>{edit ? "Edit food" : "Add new food"}</h3>
                <Field
                  label="Food name"
                  value={foodForm.name}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, name: e.target.value })
                  }
                  required
                />
                <Field
                  label="Description"
                  value={foodForm.description}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, description: e.target.value })
                  }
                />
                <div className="form-row">
                  <Field
                    label="Price (₹)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={foodForm.price}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, price: e.target.value })
                    }
                    required
                  />
                  <label className="field">
                    <span>Category</span>
                    <select
                      value={foodForm.category}
                      onChange={(e) =>
                        setFoodForm({ ...foodForm, category: e.target.value })
                      }
                    >
                      <option value="">No category</option>
                      {cats.map((c) => (
                        <option value={c.id} key={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <Field
                  label="Image URL"
                  value={foodForm.image_url}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, image_url: e.target.value })
                  }
                />
                <div className="editor-actions">
                  <button className="btn btn-dark btn-small">Save food</button>
                  <button
                    type="button"
                    className="btn btn-light btn-small"
                    onClick={() => {
                      setEdit(null);
                      setShowEditor(false);
                      setFoodForm({
                        name: "",
                        description: "",
                        price: "",
                        category: "",
                        image_url: "",
                        is_available: true,
                      });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            <div className="admin-food-list">
              {foods.map((f) => (
                <div className="admin-food" key={f.id}>
                  <img src={f.image_url || imgFallback} />
                  <div>
                    <b>{f.name}</b>
                    <small>
                      {f.category_name || "Uncategorised"} · {money(f.price)}
                    </small>
                  </div>
                  <button className="icon-btn" onClick={() => openEdit(f)}>
                    Edit
                  </button>
                  <button
                    className="icon-btn danger"
                    onClick={() => deleteFood(f.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "orders" && (
          <div className="admin-panel">
            <div className="panel-head">
              <h3>All orders</h3>
            </div>
            <OrderTable orders={orders} onStatus={updateStatus} />
          </div>
        )}
        {tab === "customers" && (
          <div className="admin-panel">
            <div className="panel-head">
              <h3>Customer details</h3>
              <span className="muted">
                {customers.length} registered customers
              </span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        {`${c.first_name || ""} ${c.last_name || ""}`.trim() ||
                          "—"}
                      </td>
                      <td>{c.username}</td>
                      <td>{c.email || "—"}</td>
                      <td>{c.phone || "—"}</td>
                      <td>{c.address || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!customers.length && (
                <p className="muted">No customers registered yet.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
function OrderTable({ orders, onStatus }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.customer_name || "Customer"}</td>
              <td>{new Date(o.created_at).toLocaleDateString()}</td>
              <td>{money(o.total)}</td>
              <td>
                <select
                  className="status-select"
                  value={o.status}
                  onChange={(e) => onStatus(o.id, e.target.value)}
                >
                  {[
                    "placed",
                    "confirmed",
                    "preparing",
                    "out_for_delivery",
                    "delivered",
                    "cancelled",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!orders.length && <p className="muted">No orders to show yet.</p>}
    </div>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="brand">
        <span className="brand-icon">
          <UtensilsCrossed size={18} />
        </span>
        <span>
          gather<span className="amp">&</span>grain
          <small>GOOD FOOD, GOOD MOOD</small>
        </span>
      </Link>
      <span>Made fresh, with a little extra love. © 2026</span>
      <div>
        <Link to="/menu">Menu</Link>
        <Link to="/orders">My orders</Link>
      </div>
    </footer>
  );
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
