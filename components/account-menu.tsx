"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { AuthChangeEvent, AuthError, Session, User } from "@supabase/supabase-js";
import { Apple, Check, LogOut, Phone, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

type Method = "email" | "phone";

function GoogleMark() {
  return <span aria-hidden="true" className="text-xl font-bold" style={{ background: "conic-gradient(#4285f4 0 25%, #34a853 25% 50%, #fbbc05 50% 72%, #ea4335 72% 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span>;
}

export function AccountMenu() {
  const supabase = getSupabaseBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [method, setMethod] = useState<Method>("email");
  const [step, setStep] = useState<"address" | "verify">("address");
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const authError = new URLSearchParams(window.location.search).get("auth_error");
    if (authError) {
      setMessage(authError);
      setAuthOpen(true);
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    }
    void supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null);
      if (session?.user) setAuthOpen(false);
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  function resetAuth() {
    setStep("address");
    setMethod("email");
    setAddress("");
    setCode("");
    setMessage("");
  }

  async function signInSocial(provider: "google" | "apple") {
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setMessage(error.message);
    setBusy(false);
  }

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const value = address.trim();
    if (method === "phone" && !/^\+[1-9]\d{7,14}$/.test(value)) {
      setMessage("Enter your phone number with country code, for example +14155551234.");
      setBusy(false);
      return;
    }
    const { error } = method === "phone"
      ? await supabase.auth.signInWithOtp({ phone: value })
      : await supabase.auth.signInWithOtp({ email: value, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (error) setMessage(error.message);
    else {
      setAddress(value);
      setStep("verify");
      setMessage(method === "email" ? "Check your email for a sign-in link or code." : "Enter the code sent to your phone.");
    }
    setBusy(false);
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.verifyOtp(method === "phone"
      ? { phone: address, token: code.trim(), type: "sms" }
      : { email: address, token: code.trim(), type: "email" });
    if (error) setMessage(error.message);
    else setAuthOpen(false);
    setBusy(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    if (error) setMessage(error.message);
    else {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      setProfileOpen(false);
    }
    setBusy(false);
  }

  const identity = user?.user_metadata?.full_name || user?.email || user?.phone || "Your account";
  return <div className={user ? "order-3 shrink-0" : "order-1 shrink-0"}>
    {!user ? <button type="button" onClick={() => { resetAuth(); setAuthOpen(true); }} className="rounded-xl border border-foreground/15 bg-white/75 px-2 py-2 text-xs font-semibold text-foreground transition hover:border-foreground/40 hover:bg-white sm:px-4 sm:text-sm"><span className="sm:hidden">Log in</span><span className="hidden sm:inline">Log in / Sign up</span></button> :
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Open profile menu" className="flex size-10 items-center justify-center rounded-xl border border-foreground/15 bg-white text-foreground shadow-sm transition hover:border-foreground/40"><UserRound className="size-5" /></button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 rounded-xl border-foreground/10 bg-white p-2 shadow-xl">
          <DropdownMenuLabel className="truncate text-xs font-medium text-muted-foreground">{identity}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { setName(user.user_metadata?.full_name || ""); setMessage(""); setProfileOpen(true); }} className="cursor-pointer rounded-lg"><UserRound /> Edit profile</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { void supabase?.auth.signOut().then(({ error }: { error: AuthError | null }) => { if (error) { setMessage(error.message); setProfileOpen(true); } }); }} className="cursor-pointer rounded-lg"><LogOut /> Log out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>}

    <Dialog open={authOpen} onOpenChange={setAuthOpen}>
      <DialogContent className="max-h-[min(90vh,850px)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[28px] border-0 bg-[#282828] p-6 text-white shadow-2xl sm:p-8 [&>button]:text-white">
        <DialogTitle className="text-center text-3xl font-medium tracking-tight">Log in or sign up</DialogTitle>
        <DialogDescription className="mb-4 text-center text-sm leading-relaxed text-white/70">Save your Routewise profile and pick up where you left off.</DialogDescription>
        {!supabase && <p role="status" className="rounded-xl bg-amber-500/15 p-3 text-sm text-amber-100">Account sign-in is being set up. Add the Supabase project keys to enable it.</p>}
        <div className="grid gap-3">
          <button type="button" disabled={!supabase || busy} onClick={() => void signInSocial("google")} className="flex h-12 items-center justify-center gap-3 rounded-full border border-white/25 bg-[#202020] font-medium transition hover:bg-white/10 disabled:opacity-50"><GoogleMark /> Continue with Google</button>
          <button type="button" disabled={!supabase || busy} onClick={() => void signInSocial("apple")} className="flex h-12 items-center justify-center gap-3 rounded-full border border-white/25 bg-[#202020] font-medium transition hover:bg-white/10 disabled:opacity-50"><Apple className="size-5 fill-current" /> Continue with Apple</button>
          <button type="button" disabled={!supabase || busy} onClick={() => { setMethod("phone"); setStep("address"); setMessage(""); }} className="flex h-12 items-center justify-center gap-3 rounded-full border border-white/25 bg-[#202020] font-medium transition hover:bg-white/10 disabled:opacity-50"><Phone className="size-5" /> Continue with phone</button>
        </div>
        <div className="flex items-center gap-4 text-xs text-white/55"><span className="h-px flex-1 bg-white/20" />OR<span className="h-px flex-1 bg-white/20" /></div>
        <form onSubmit={step === "address" ? sendCode : verifyCode} className="grid gap-3">
          {step === "address" ? <>
            <label htmlFor="auth-address" className="text-sm">{method === "email" ? "Email address" : "Phone number"}</label>
            <input id="auth-address" required type={method === "email" ? "email" : "tel"} autoComplete={method === "email" ? "email" : "tel"} value={address} onChange={event => setAddress(event.target.value)} placeholder={method === "email" ? "you@example.com" : "+14155551234"} className="h-12 rounded-xl border border-white/25 bg-black/50 px-4 text-white outline-none placeholder:text-white/40 focus:border-white" />
          </> : <>
            <label htmlFor="auth-code" className="text-sm">Verification code</label>
            <input id="auth-code" required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={event => setCode(event.target.value)} placeholder="Enter your code" className="h-12 rounded-xl border border-white/25 bg-black/50 px-4 text-white outline-none placeholder:text-white/40 focus:border-white" />
            <button type="button" onClick={() => { setStep("address"); setCode(""); setMessage(""); }} className="text-left text-xs text-white/70 underline">Use a different {method === "email" ? "email" : "phone number"}</button>
          </>}
          {message && <p role="status" className="text-sm text-white/80">{message}</p>}
          <button type="submit" disabled={!supabase || busy} className="mt-2 h-12 rounded-full bg-white font-semibold text-[#202020] transition hover:bg-white/85 disabled:opacity-50">{busy ? "Please wait…" : step === "verify" ? "Verify" : "Continue"}</button>
          {method === "phone" && step === "address" && <button type="button" onClick={() => { setMethod("email"); setMessage(""); }} className="text-xs text-white/70 underline">Use email instead</button>}
        </form>
      </DialogContent>
    </Dialog>

    <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6">
        <DialogTitle className="text-2xl">Edit profile</DialogTitle>
        <DialogDescription>Choose the name shown on your account.</DialogDescription>
        <form onSubmit={saveProfile} className="mt-3 grid gap-3">
          <label htmlFor="profile-name" className="text-sm font-medium">Name</label>
          <input id="profile-name" value={name} onChange={event => setName(event.target.value)} autoComplete="name" className="h-11 rounded-xl border border-black/20 px-3 outline-none focus:border-black" />
          {user?.email && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
          {user?.phone && <p className="truncate text-sm text-muted-foreground">{user.phone}</p>}
          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
          <button type="submit" disabled={busy} className="mt-2 flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground text-background disabled:opacity-50"><Check className="size-4" /> Save changes</button>
        </form>
      </DialogContent>
    </Dialog>
  </div>;
}
