import type { Metadata } from "next";
import { LoginView } from "@/components/LoginView";

export const metadata: Metadata = { title: "Login or sign up", robots: { index: false } };

export default function LoginPage() {
  return <LoginView />;
}
