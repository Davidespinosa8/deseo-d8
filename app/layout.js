import "./globals.css";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : null);
export const metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "Un deseo para 2027 | D8 Creative",
  description: "Hay personas que hacen que un año valga la pena. Un pequeño regalo de D8 Creative para vos.",
  icons: { icon: "/d8-icon.svg" },
  openGraph: {
    title: "Un deseo para tu 2027",
    description: "Hay un regalo esperándote. Abrilo y descubrí tu deseo.",
    type: "website",
    locale: "es_AR",
    ...(siteUrl ? { images: [{ url: "/Carta.png", alt: "Una carta de D8 Creative" }] } : {}),
  },
};
export default function RootLayout({ children }) {
  return <html lang="es-AR"><body>{children}</body></html>;
}
