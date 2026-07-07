// Ikon SVG bergaya futuristik (geometric, tech, nodes)
// Menggunakan stroke=currentColor agar warnanya mengikuti parent (Tailwind text-color)

export function DashIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <rect x="3"y="3"width="7"height="7"rx="1"/>
      <rect x="14"y="3"width="7"height="7"rx="1"/>
      <rect x="14"y="14"width="7"height="7"rx="1"/>
      <path d="M3 14h7v7H3z"/>
    </svg>
  );
}

export function HistIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <circle cx="12"cy="12"r="10"/>
      <path d="M12 6v6l4 2"/>
      <circle cx="12"cy="12"r="2"fill="currentColor"/>
    </svg>
  );
}

export function AdminIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <path d="M12 8v4"/>
      <circle cx="12"cy="16"r="1"fill="currentColor"/>
    </svg>
  );
}

export function UserIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <circle cx="12"cy="8"r="4"/>
      <path d="M4 20c0-4 4-5 8-5s8 1 8 5"/>
    </svg>
  );
}

export function ActivityIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  );
}

export function DataIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M3 3v18h18"/>
      <path d="M7 14l4-4 4 4 4-8"/>
      <circle cx="7"cy="14"r="1.5"fill="currentColor"/>
      <circle cx="11"cy="10"r="1.5"fill="currentColor"/>
      <circle cx="15"cy="14"r="1.5"fill="currentColor"/>
      <circle cx="19"cy="6"r="1.5"fill="currentColor"/>
    </svg>
  );
}

// MeetMind (Brain / Neural Node)
export function BrainIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M12 4c-3.3 0-6 2.7-6 6 0 1.3.4 2.5 1.1 3.5L4 18l3.1-1.1c1.4.7 3 1.1 4.9 1.1s3.5-.4 4.9-1.1L20 18l-3.1-4.5c.7-1 1.1-2.2 1.1-3.5 0-3.3-2.7-6-6-6z"/>
      <circle cx="12"cy="11"r="2"fill="currentColor"/>
      <path d="M12 13v2"/>
      <path d="M10 11H8"/>
      <path d="M14 11h2"/>
    </svg>
  );
}

// NewsLens (Holographic Panes)
export function NewsIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <polygon points="12 2 22 8 22 16 12 22 2 16 2 8"/>
      <polyline points="2 8 12 14 22 8"/>
      <line x1="12"y1="14"x2="12"y2="22"/>
      <circle cx="12"cy="14"r="1.5"fill="currentColor"/>
    </svg>
  );
}

// DebugBuddy (Cyber Bug)
export function BugIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <rect x="8"y="8"width="8"height="8"rx="2"/>
      <path d="M8 10H5m3 4H5m11-4h3m-3 4h3M10 8V5m4 3V5m-4 11v3m4-3v3"/>
      <circle cx="12"cy="12"r="1"fill="currentColor"/>
    </svg>
  );
}

// LegalEasy (Scales of Justice - Angular)
export function ScaleIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M12 2v20M8 5h8"/>
      <path d="M4 14l4-9 4 9H4zM12 14l4-9 4 9h-8z"/>
      <path d="M2 22h20"/>
    </svg>
  );
}

export function SunIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <circle cx="12"cy="12"r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>
  );
}

export function MoonIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  );
}

export function MenuIcon({ className = "w-5 h-5"}) {
  return (
    <svg className={className} viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="1.5"strokeLinecap="round"strokeLinejoin="round">
      <line x1="4"y1="12"x2="20"y2="12"/>
      <line x1="4"y1="6"x2="20"y2="6"/>
      <line x1="4"y1="18"x2="20"y2="18"/>
    </svg>
  );
}
