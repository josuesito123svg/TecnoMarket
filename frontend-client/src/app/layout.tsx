
import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import "./account-checkout.css";

import { StoreProvider } from "./StoreContext";

export const metadata: Metadata = {
  title: "TecnoMarket | Tienda virtual",
  description:
    "Compra productos tecnológicos, equipos y accesorios en TecnoMarket."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
