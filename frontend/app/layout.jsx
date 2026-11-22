import "./styles.css";

export const metadata = {
  title: "Sentinel AI",
  description: "Try the Sentinel AI Gateway.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
