import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export default function Login({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", full_name: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const field = (name, label, props) => (
    <label className="block text-sm font-medium">
      <span className="mb-1.5 block">{label}</span>
      <input className="input" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
    </label>
  );

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(form.email, form.full_name, form.password);
      else await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <img src="/favicon.svg" alt="" className="mx-auto mb-3 h-14 w-14" />
          <h1 className="font-display text-3xl font-bold text-white">MEETMIND<span className="text-brand-400">.AI</span></h1>
          <p className="mt-1 text-sm text-slate-400">{isRegister ? "Buat akun baru" : "Masuk ke akun kamu"}</p>
        </div>
        <form onSubmit={submit} className="card space-y-4">
          {error && <Alert>{error}</Alert>}
          {isRegister && field("full_name", "Nama lengkap", { autoComplete: "name" })}
          {field("email", "Email", { type: "email", required: true, autoComplete: "email" })}
          {field("password", "Password", { type: "password", required: true, minLength: isRegister ? 8 : undefined, maxLength: 72, autoComplete: isRegister ? "new-password" : "current-password" })}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Memproses…" : isRegister ? "Daftar" : "Masuk"}</button>
          <p className="text-center text-sm text-slate-400">
            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
            <Link to={isRegister ? "/login" : "/register"} className="font-semibold text-brand-300 hover:underline">
              {isRegister ? "Masuk" : "Daftar"}
            </Link>
          </p>
        </form>
        {!isRegister && import.meta.env.DEV && (
          <p className="mt-4 text-center text-xs text-slate-500">Demo lokal: admin@example.com / admin123</p>
        )}
      </div>
    </main>
  );
}
