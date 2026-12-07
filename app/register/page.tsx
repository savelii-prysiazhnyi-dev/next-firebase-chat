"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { ArrowRight, Loader2, MessageCircle, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { generateAvatarUrl } from "@/lib/avatar";
import { auth, firestore, isFirebaseConfigured } from "@/lib/firebase";

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(() => generateAvatarUrl("welcome"));
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setAvatarUrl(generateAvatarUrl());
  }, []);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) nextErrors.name = "Name is required";
    if (!email.trim() || !emailRegex.test(email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (password.length < 6) nextErrors.password = "Password must be at least 6 characters";
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!isFirebaseConfigured || !auth || !firestore) {
      toast.error("Firebase environment variables are not configured");
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = credential.user;

      await setDoc(doc(firestore, "users", user.uid), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        avatarUrl,
        status: "online",
      });

      router.push("/");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to register";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="app-shell w-full max-w-md rounded-[28px] border border-white/75 p-2.5 shadow-shell">
        <div className="rounded-[22px] border border-hairline bg-white p-7 sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-obsidian text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-ink">Create account</h1>
              <p className="text-xs text-muted">Pick your avatar and join the workspace</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="flex items-center justify-between rounded-2xl border border-hairline bg-canvas/60 px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={avatarUrl}
                  alt="Selected avatar"
                  className="h-14 w-14 rounded-full border border-hairline bg-white object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-ink">Profile Avatar</p>
                  <p className="text-[11px] text-muted">Shuffle for a fresh look</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAvatarUrl(generateAvatarUrl())}
                className="flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-obsidian hover:bg-obsidian hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-name"
                className="block text-xs font-medium uppercase tracking-wider text-muted"
              >
                Display Name
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Sophia Brown"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-hairline bg-canvas/70 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-obsidian focus:bg-white focus:outline-none"
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium uppercase tracking-wider text-muted"
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="sophia@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-hairline bg-canvas/70 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-obsidian focus:bg-white focus:outline-none"
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-medium uppercase tracking-wider text-muted"
                >
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-hairline bg-canvas/70 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-obsidian focus:bg-white focus:outline-none"
                />
                {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-medium uppercase tracking-wider text-muted"
                >
                  Confirm
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-2xl border border-hairline bg-canvas/70 px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-obsidian focus:bg-white focus:outline-none"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-3 text-sm font-medium text-white transition hover:bg-obsidian/90 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-ink underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
