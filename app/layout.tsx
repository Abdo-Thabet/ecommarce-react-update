import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "./providers";
import Shell from "./shell";

export const metadata: Metadata = {
  title: "FreshCart",
  description: "FreshCart - Your One-Stop Shop for Fresh Products",
  icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/css/517be5c1147a88c8.css" />
        <link rel="stylesheet" href="/css/febab3fae21381e6.css" />
        <link rel="stylesheet" href="/css/8359036fff7ea7d3.css" />
        <link rel="stylesheet" href="/css/app.css" />
      </head>
      <body className="exo_e18d824-module__DOkvPG__className font-medium antialiased">
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
