"use client";
import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function Page() {
  const [sent, setSent] = useState(false);
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-12">
      <div className="card w-full max-w-md p-7">
        {sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto h-12 w-12 text-ok" />
            <h1 className="mt-4 text-xl font-extrabold text-navy">Check your inbox</h1>
            <p className="mt-2 text-sm text-slate-500">If an account exists for that email, a reset link has been sent. (Demo: no email is actually sent.)</p>
            <Link href="/login" className="btn-primary mt-6">Back to login</Link>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <h1 className="text-2xl font-extrabold text-navy">Forgot password?</h1>
            <p className="mt-1 text-sm text-slate-500">Enter your email and we’ll send a reset link.</p>
            <label className="label mt-5" htmlFor="e">Email</label>
            <input id="e" type="email" required className="input" />
            <button className="btn-primary mt-4 w-full">Send reset link</button>
            <Link href="/login" className="mt-4 block text-center text-sm font-semibold text-brand">Back to login</Link>
          </form>
        )}
      </div>
    </div>
  );
}
