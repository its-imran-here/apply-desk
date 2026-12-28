import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="text-sm text-muted-foreground">404</p>
        <h1 className="mt-2 font-heading text-4xl">That page is not in the log</h1>
        <Link
          href="/"
          className="mt-6 inline-flex text-sm text-primary underline-offset-4 hover:underline"
        >
          Back to the desk
        </Link>
      </div>
    </main>
  );
}
