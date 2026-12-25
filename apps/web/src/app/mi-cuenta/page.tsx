import type { Metadata } from "next";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { LoginScreen } from "@/screens/Auth/LoginScreen";
import { AccountRouteGuard } from "@/features/auth/components/AccountRouteGuard";
import { PageTransition } from "@/shared/components/motion/PageTransition";

export const metadata: Metadata = {
  title: "Mi Cuenta",
  robots: { index: false, follow: false },
};

export default function MiCuentaPage() {
  return (
    <PageTransition>
      <AuthProvider>
        <AccountRouteGuard>
          <LoginScreen />
        </AccountRouteGuard>
      </AuthProvider>
    </PageTransition>
  );
}
