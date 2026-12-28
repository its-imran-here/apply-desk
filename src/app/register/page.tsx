import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "~/components/register-form";
import { ThemeToggle } from "~/components/theme-toggle";
import { auth } from "~/server/auth";

export const dynamic = "force-dynamic";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-border px-12 py-10 pb-16 lg:flex">
        <p className="text-xl font-extrabold tracking-tight"><span className="text-[#d8ff3e]">&lt;/&gt;</span> Apply<span className="text-[#d8ff3e]">Desk</span></p>
        <div className="max-w-md">
          <h1 className="font-heading text-5xl leading-tight">
            Keep the hunt in <em className="font-heading font-normal italic text-[#d8ff3e]">one place.</em>
          </h1>
          <p className="mt-4 text-muted-foreground">
            Track every job application you send, the ones still waiting, and
            the replies that already came back. Free for anyone — your log is
            private to your account.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Your applications, in one desk</p>
      </section>
      <section className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-start justify-between gap-4 lg:hidden">
            <div>
              <p className="text-3xl font-extrabold tracking-tight"><span className="text-[#d8ff3e]">&lt;/&gt;</span> Apply<span className="text-[#d8ff3e]">Desk</span></p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your applications, in one desk
              </p>
            </div>
            <ThemeToggle />
          </div>
          <div className="mb-6 hidden lg:block">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-3xl">Create account</h2>
              <ThemeToggle />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Start tracking your applications in a minute.
            </p>
          </div>
          <div className="rounded-[18px] border border-border bg-card p-5">
            <RegisterForm />
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
