import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import Icon from "../components/icons";
import MeetingDemo from "../components/MeetingDemo";
import StarBorder from "../components/reactbits/StarBorder";
import WarpText from "../components/reactbits/WarpText";
import SmokeBackground from "../components/SmokeBackground";
import { Alert } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import LanguageToggle from "../components/LanguageToggle";
import { tr } from "../lib/i18n";
import Credit from "../components/Credit";

export default function Login({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", full_name: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  const field = (name, label, icon, props, after) => (
    <label className="block text-sm font-medium text-slate-300">
      <span className="mb-2 block">{label}</span>
      <span className="relative block">
        <Icon name={icon} className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500" />
        <input className="input !h-12 !rounded-xl !pl-11 !text-[15px]" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
        {after}
      </span>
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
    <main className="min-h-screen overflow-x-clip lg:grid lg:grid-cols-[1.15fr_1fr]">
      <SmokeBackground />
      <section className="hidden items-center justify-center px-10 py-5 lg:flex xl:px-16">
        <div className="w-full max-w-xl">
          {/* margin negatif mengimbangi ruang kosong kanvas untuk distorsi */}
          <h2 className="-mx-3 -my-5 font-display text-white">
            <WarpText
              text={tr("Meeting over, tasks\nalready assigned.", "Rapat selesai, tugasnya\nsudah terbagi.")}
              align="left"
              chromatic={0.35}
              fontSize="3rem"
              fontWeight={700}
              letterSpacing="normal"
              lineHeight={1.08}
              style={{ height: "9rem", minHeight: 0 }}
            />
          </h2>
          <p className="mb-5 mt-3 text-slate-200">{tr("Summaries, decisions, and action items from a transcript or a recording.", "Ringkasan, keputusan, dan action items dari transkrip atau rekaman.")}</p>
          <MeetingDemo />
        </div>
      </section>

      <section className="flex min-h-screen flex-col border-white/10 bg-[#060b14]/65 px-6 py-10 backdrop-blur-2xl sm:px-12 lg:border-l">
        <div className="enter mx-auto my-auto w-full max-w-[24rem]">
          <div className="flex items-center justify-between gap-4">
            <Brand className="text-2xl" />
            <LanguageToggle />
          </div>
          <h1 className="mt-10 font-display text-4xl font-bold text-white">{isRegister ? tr("Create your account", "Buat akun") : tr("Welcome back", "Selamat datang kembali")}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {isRegister ? tr("Sign up to start analyzing your meetings.", "Daftar untuk mulai menganalisis rapatmu.") : tr("Sign in to get back to your meetings.", "Masuk untuk melanjutkan ke ruang rapatmu.")}
          </p>

          <nav className="relative mt-8 grid grid-cols-2 rounded-xl bg-white/[.04] p-1 text-center text-sm font-semibold" aria-label={tr("Choose sign in or sign up", "Pilih masuk atau daftar")}>
            <span aria-hidden="true" className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white/10 transition-transform duration-300 ${isRegister ? "translate-x-full" : ""}`} />
            {[["/login", tr("Sign in", "Masuk"), !isRegister], ["/register", tr("Sign up", "Daftar"), isRegister]].map(([to, text, active]) => (
              <Link key={to} to={to} aria-current={active ? "page" : undefined} className={`relative rounded-lg py-2.5 transition ${active ? "text-white" : "text-slate-400 hover:text-slate-200"}`}>
                {text}
              </Link>
            ))}
          </nav>

          <form onSubmit={submit} className="stagger mt-6 space-y-5">
            {error && <Alert>{error}</Alert>}
            {isRegister && field("full_name", tr("Full name", "Nama lengkap"), "user", { autoComplete: "name" })}
            {field("email", "Email", "mail", { type: "email", required: true, autoComplete: "email", placeholder: tr("name@company.com", "nama@perusahaan.com") })}
            {field(
              "password",
              "Password",
              "lock",
              { type: visible ? "text" : "password", required: true, minLength: isRegister ? 8 : undefined, maxLength: 72, autoComplete: isRegister ? "new-password" : "current-password", placeholder: isRegister ? tr("At least 8 characters", "Minimal 8 karakter") : "" },
              <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:text-white" aria-label={visible ? tr("Hide password", "Sembunyikan password") : tr("Show password", "Tampilkan password")} aria-pressed={visible} onClick={() => setVisible(!visible)}>
                <Icon name={visible ? "eyeOff" : "eye"} className="h-[18px] w-[18px]" />
              </button>,
            )}
            <StarBorder
              type="submit"
              disabled={busy}
              className="group h-12 w-full !text-[15px] !font-semibold transition active:scale-[.98]"
              backgroundColor="#1668dc"
              textColor="#ffffff"
              color="#e0f0ff"
              borderColor="rgba(255,255,255,.18)"
              thickness={1.5}
            >
              {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {busy ? tr("Working…", "Memproses…") : isRegister ? tr("Create account", "Buat akun") : tr("Sign in", "Masuk")}
              {!busy && <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
            </StarBorder>
          </form>

          <p className="mt-5 text-center">
            <Link to="/demo" className="text-sm font-semibold text-brand-300 underline underline-offset-4 transition hover:text-brand-200">{tr("Try the demo without signing up", "Coba demo tanpa daftar")}</Link>
          </p>

          {!isRegister && import.meta.env.DEV && (
            <p className="mt-6 text-center text-xs text-slate-500">{tr("Local demo", "Demo lokal")}: admin@example.com / admin123</p>
          )}
        </div>
        <Credit className="pt-8" />
      </section>
    </main>
  );
}
