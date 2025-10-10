"use client";
export default function BillingPage() {
  return (
    <div className="mt-10">
      <h1 className="text-2xl font-semibold mb-4">Billing</h1>
      <button
        className="bg-black text-white rounded px-4 py-2"
        onClick={async () => {
          const res = await fetch("/api/billing/checkout", { method: "POST" });
          const json = await res.json();
          if (json.url) window.location.href = json.url;
        }}
      >
        Upgrade
      </button>
    </div>
  );
}
