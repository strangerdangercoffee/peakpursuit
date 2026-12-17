import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { treksMenu } from "@/lib/navMenu";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav menu={treksMenu()} />
      {children}
      <Footer />
    </>
  );
}
