import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import LoginPreview from "../components/LoginPreview";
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
    <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center gap-16 px-4 py-8">
      <LoginPreview />
      <div className="enter w-full max-w-sm">
        <div className="mb-6">
          <Brand className="justify-center text-3xl lg:justify-start" />
          <h1 className="mt-3 text-center text-sm text-slate-400 lg:text-left">{isRegister ? "Buat akun baru" : "Masuk ke akun kamu"}</h1>
        </div>
        <form onSubmit={submit} className="card space-y-4 !p-6">
          {error && <Alert>{error}</Alert>}
          {isRegister && field("full_name", "Nama lengkap", { autoComplete: "name" })}
          {field("email", "Email", { type: "email", required: true, autoComplete: "email" })}
          {field("password", "Password", { type: "password", required: true, minLength: isRegister ? 8 : undefined, maxLength: 72, autoComplete: isRegister ? "new-password" : "current-password" })}
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "Memproses…" : isRegister ? "Daftar" : "Masuk"}</button>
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
