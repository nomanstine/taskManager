import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { locale, t } from "@/lib/i18n";
import { currentMember } from "@/server/session";
import "./globals.css";

export const metadata: Metadata = { title: t("app.name"), description: t("app.description") };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const member = await currentMember();
  return (
    <html lang={locale} data-mode={member?.theme ?? "auto"} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
