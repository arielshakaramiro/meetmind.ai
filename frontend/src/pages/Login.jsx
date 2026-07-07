import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login({ mode = "login"}) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", full_name: "", password: ""});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) =>(e) =>setForm({ ...form, [k]: e.target.value });

  const submit = async (e) =>{
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) {
        await register(form.email, form.full_name, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-brand-100 px-4 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-black text-white shadow-lg">
            AI
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            MeetMind.AI
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isRegister ? "Buat akun baru": "Masuk ke akun Anda"}
          </p>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
              {error}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">Nama Lengkap</label>
              <input
                className="input"
                value={form.full_name}
                onChange={set("full_name")}
                placeholder="Nama Anda"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={set("email")}
              placeholder="anda@perusahaan.com"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input"
              value={form.password}
              onChange={set("password")}
              placeholder="••••••••"
            />
          </div>

          <button type="submit"disabled={busy} className="btn-primary w-full">
            {busy ? "Memproses...": isRegister ? "Daftar": "Masuk"}
          </button>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            {isRegister ? (
              <>
                Sudah punya akun?{""}
                <Link to="/login"className="font-semibold text-brand-600 hover:underline">
                  Masuk
                </Link>
              </>
            ) : (
              <>
                Belum punya akun?{""}
                <Link to="/register"className="font-semibold text-brand-600 hover:underline">
                  Daftar
                </Link>
              </>
            )}
          </p>
        </form>

        {!isRegister && (
          <p className="mt-4 text-center text-xs text-slate-400">
            Demo admin: <span className="font-mono">admin@example.com</span>/ admin
          </p>
        )}
      </div>
    </div>
  );
}