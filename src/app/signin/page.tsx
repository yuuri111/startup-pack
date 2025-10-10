"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <div className="max-w-md mx-auto mt-24">
      <h1 className="text-2xl font-semibold mb-6">Sign in</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          await signIn("credentials", {
            email,
            password,
            callbackUrl: "/dashboard",
          });
        }}
        className="space-y-4"
      >
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          disabled={loading}
          className="w-full bg-black text-white rounded py-2"
        >
          Sign in
        </button>
      </form>
      <p className="text-sm text-gray-500 mt-3">
        初回は /api/auth/register でユーザー作成してください。
      </p>
    </div>
  );
}
