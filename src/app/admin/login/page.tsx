import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0C1115] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <Image
          src="/images/bray-logo.png"
          alt="Bray Electric"
          width={180}
          height={63}
          className="h-12 w-auto"
          priority
        />
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E86439]">
          Owner &amp; team portal
        </p>
        <h1 className="font-display-brand mt-1 text-2xl text-[#196C2B]">Sign in to Bray Admin</h1>
        <LoginForm />
      </div>
    </div>
  );
}
