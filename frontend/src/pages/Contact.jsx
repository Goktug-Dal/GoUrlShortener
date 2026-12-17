import { useState } from "react";
import { API_BASE } from "../api";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState(null); // "sent" | "error"
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card contact-card" onSubmit={submit}>
      <h1>Contact us</h1>
      <p className="auth-sub">Questions or feedback? Drop us a message.</p>

      <label>Name
        <input type="text" value={form.name} onChange={set("name")} required />
      </label>
      <label>Email
        <input type="email" value={form.email} onChange={set("email")} required />
      </label>
      <label>Subject
        <input type="text" value={form.subject} onChange={set("subject")} />
      </label>
      <label>Message
        <textarea rows={5} value={form.message} onChange={set("message")} required />
      </label>

      {status === "sent" && <p className="form-success">Thanks! We'll get back to you soon.</p>}
      {status === "error" && (
        <p className="form-error">
          Couldn't send your message — the backend doesn't have a <code>/api/contact</code> endpoint yet (snippet below).
        </p>
      )}
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
