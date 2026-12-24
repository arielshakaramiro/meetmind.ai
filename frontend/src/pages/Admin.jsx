import { useEffect, useState } from "react";
import { Alert, PageHeader, Tabs } from "../components/ui";
import { api } from "../lib/api";
import { locale, tr } from "../lib/i18n";

const time = (value) => new Date(value).toLocaleString(locale());

const VIEWS = {
  audit: {
    columns: () => tr(["Time", "User", "Action", "Resource", "IP"], ["Waktu", "User", "Aksi", "Resource", "IP"]),
    row: (a) => [time(a.created_at), a.user_email, a.action, a.resource, a.ip_address],
  },
  users: {
    columns: () => tr(["Name", "Email", "Role", "Status", "Joined"], ["Nama", "Email", "Role", "Status", "Terdaftar"]),
    row: (u) => [u.full_name, u.email, u.role, u.is_active ? tr("Active", "Aktif") : tr("Disabled", "Nonaktif"), time(u.created_at)],
  },
};

export default function Admin() {
  const [tab, setTab] = useState("audit");
  const [data, setData] = useState({ audit: [], users: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/admin/audit?limit=100"), api.get("/admin/users")])
      .then(([audit, users]) => setData({ audit, users }))
      .catch((e) => setError(e.message));
  }, []);

  const view = VIEWS[tab];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title={tr("Admin panel", "Panel Admin")} description={tr("Users and system activity.", "Pengguna dan aktivitas sistem.")} />
      {error && <Alert>{error}</Alert>}
      <Tabs label={tr("Admin data", "Data admin")} tabs={[["audit", "Audit log"], ["users", tr("Users", "Pengguna")]]} active={tab} onChange={setTab} />
      <div key={tab} className="card enter overflow-x-auto !p-0">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-slate-400">
            <tr>{view.columns().map((c) => <th key={c} className="px-5 py-3.5 font-medium">{c}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-white/[.05]">
            {data[tab].map((item) => (
              <tr key={item.id} className="transition hover:bg-white/[.03]">
                {view.row(item).map((cell, i) => <td key={i} className="px-5 py-3">{cell || "—"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
