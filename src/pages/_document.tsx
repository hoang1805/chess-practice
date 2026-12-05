import { Head, Html, Main, NextScript } from "next/document";
import { asset } from "@/lib/asset";

export default function Document() {
  return (
    <Html lang="vi">
      <Head>
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={asset("/apple-touch-icon.png")}
        />
        <link rel="icon" type="image/x-icon" href={asset("/favicon.ico")} />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={asset("/favicon-32x32.png")}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href={asset("/favicon-16x16.png")}
        />
        <meta
          name="description"
          content="Luyện cờ vua: học, đánh với bot theo elo, phân tích ván đấu."
        />

        <meta property="og:title" content="Luyện Cờ Vua" />
        <meta property="og:type" content="website" />

        {/* Installable app (PWA), incl. iOS home screen */}
        <link rel="manifest" href={asset("/site.webmanifest")} />
        <meta name="theme-color" content="#262421" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content="Luyện Cờ" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
