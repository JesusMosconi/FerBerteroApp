import "./globals.css";

export const metadata = { title: "FerBerteroApp · Demo", description: "Demo privada de rutinas y seguimiento" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
