"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#333333]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-1.5 h-12 w-full rounded-lg border border-[#D4D8DC] px-3.5 text-sm focus:border-[#E86439] focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-[#333333]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5 h-12 w-full rounded-lg border border-[#D4D8DC] px-3.5 text-sm focus:border-[#E86439] focus:outline-none"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-md bg-[#FFF3EE] px-3.5 py-2.5 text-xs font-semibold text-[#B83E14]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E86439] text-sm font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#D94F1F] disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
        <span>{pending ? "Signing in" : "Sign in"}</span>
      </button>
    </form>
  );
}
