"use client";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function Dashboard() {
  const { data, mutate } = useSWR("/api/projects", fetcher);
  return (
    <div className="space-y-6 mt-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <button
          className="bg-black text-white rounded px-4 py-2"
          onClick={async () => {
            await fetch("/api/projects", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: `Project ${Date.now()}` }),
            });
            mutate();
          }}
        >
          New Project
        </button>
      </div>
      <ul className="space-y-2">
        {(data?.projects as { id: string; name: string }[] | undefined)?.map(
          (p) => (
            <li key={p.id} className="border rounded p-3">
              {p.name}
            </li>
          )
        )}
      </ul>
    </div>
  );
}
