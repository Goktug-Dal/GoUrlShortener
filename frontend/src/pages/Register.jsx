import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", email2: "", password: "", password2: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    if (form.username.trim().length < 3) return "Username must be at least 3 characters.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (form.email.trim().toLowerCase() !== form.email2.trim().toLowerCase()) return "Email addresses don't match.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.password2) return "Passwords don't match.";
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setBusy(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/", { replace: true });
    } catch (err2) {
      setError(err2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1>Create an account</h1>
        <p className="auth-sub">Sign up and your links last 15 days.</p>

        <label>Username
          <input type="text" value={form.username} onChange={set("username")} autoComplete="username" />
        </label>
        <label>Email
          <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label>Confirm email
          <input type="email" value={form.email2} onChange={set("email2")} autoComplete="email" />
        </label>
        <label>Password (min 6 characters)
          <input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
        </label>
        <label>Confirm password
          <input type="password" value={form.password2} onChange={set("password2")} autoComplete="new-password" />
        </label>

        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Creating account…" : "Sign up"}
        </button>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
