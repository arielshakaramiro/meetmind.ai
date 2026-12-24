import { useEffect, useState } from "react";

function Clock({ email }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-right">
      <time className="block font-mono text-4xl leading-none text-white">{now.toLocaleTimeString("id-ID", { hour12: false })}</time>
      <p className="mt-1 text-xs text-slate-400">
        {now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
      <p className="mt-1 font-mono text-xs text-brand-400">{email}</p>
    </div>
  );
}

export default function Header({ email }) {
  return (
    <div className="hidden items-center justify-between gap-4 border-b sm:flex border-line bg-gradient-to-r from-[#07101d]/80 via-[#08121f]/70 to-[#060d18]/80 px-4 py-4 sm:px-6 lg:px-8">
      <div>
        <p className="font-display text-2xl font-bold leading-none tracking-wide text-white sm:text-3xl">MEETMIND.AI</p>
        <p className="mt-1 text-sm text-brand-400">AI-Powered Meeting Assistant</p>
      </div>
      <Clock email={email} />
    </div>
  );
}
