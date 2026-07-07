import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Admin() {
  const [tab, setTab] = useState("audit");
  const [audit, setAudit] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() =>{
    api.get("/admin/audit?limit=100").then(setAudit).catch(() =>{});
    api.get("/admin/users").then(setUsers).catch(() =>{});
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">️ Panel Admin</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Kelola pengguna dan pantau aktivitas sistem.
        </p>
      </div>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { k: "audit", l: "Audit Log"},
          { k: "users", l: "Pengguna"},
        ].map((t) =>(
          <button
            key={t.k}
            onClick={() =>setTab(t.k)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === t.k
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "audit"&& (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-2.5 font-medium">Waktu</th>
                <th className="px-4 py-2.5 font-medium">User</th>
                <th className="px-4 py-2.5 font-medium">Aksi</th>
                <th className="px-4 py-2.5 font-medium">Resource</th>
                <th className="px-4 py-2.5 font-medium">IP</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((a) =>(
                <tr
                  key={a.id}
                  className="border-t border-slate-100 dark:border-slate-800"
                >
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {new Date(a.created_at).toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-2.5">{a.user_email || "—"}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium dark:bg-slate-800">
                      {a.action}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {a.resource || "—"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-400">{a.ip_address || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users"&& (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-2.5 font-medium">Nama</th>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Terdaftar</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) =>(
                <tr
                  key={u.id}
                  className="border-t border-slate-100 dark:border-slate-800"
                >
                  <td className="px-4 py-2.5 font-medium">{u.full_name || "—"}</td>
                  <td className="px-4 py-2.5">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                        u.role === "admin"
                          ? "bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {u.is_active ? (
                      <span className="text-emerald-600">● Aktif</span>
                    ) : (
                      <span className="text-slate-400">● Nonaktif</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {new Date(u.created_at).toLocaleDateString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
