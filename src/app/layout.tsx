import "~/styles/globals.css";

import { type Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";

import { AppProviders } from "~/components/providers";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: {
    default: "Apply Desk",
    template: "%s · Apply Desk",
  },
  description: "Track your job applications in one place. Free for anyone.",
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${fraunces.variable} dark`}
      suppressHydrationWarning
    >
      <body>
        <AppProviders>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </AppProviders>
      </body>
    </html>
  );
}
