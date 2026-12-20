import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";
export const metadata = {
  title: "Sakaker | سكاكر — Delivery Operations",
  description: "Sakaker operations sandbox",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
