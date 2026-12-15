import type { Metadata } from "next";
import { MarcaScreen } from "@/screens/Marca";

export const metadata: Metadata = {
  title: "Manual de marca | Glass & Aluminum Company",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <MarcaScreen />;
}
