import Script from "next/script";
import { siteUrl } from "./site";
import "./theme.css";
import "./chat.css";

export const metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: { url: "/favicon.png", type: "image/png", sizes: "384x384" } },
  verification: { google: "XD-Gc328hvNBhitzA7bqlmppkahEA4vAFmDCJ1_4JKY" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script src="/chat.js" />
      </body>
    </html>
  );
}
