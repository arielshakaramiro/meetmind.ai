export default function Brand({ className = "text-lg" }) {
  return (
    <p className={`flex items-center gap-2 font-display font-bold tracking-wide text-white ${className}`}>
      <img src="/favicon.svg" alt="" className="h-[1.4em] w-[1.4em]" />
      <span>MEETMIND<span className="text-brand-400">.AI</span></span>
    </p>
  );
}
