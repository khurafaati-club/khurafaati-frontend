import type { Metadata } from "next";
import { AccountFrame } from "@/components/AccountFrame";
import { ProfileForm } from "@/components/ProfileForm";
import { formatPhone, requireCustomer } from "@/lib/session";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default function ProfilePage() {
  return (
    <AccountFrame active="profile" title="Profile" intro="How we greet you, and where order updates go.">
      <Profile />
    </AccountFrame>
  );
}

async function Profile() {
  const customer = await requireCustomer("/account/profile");
  return <ProfileForm phone={formatPhone(customer.phone)} name={customer.name ?? ""} email={customer.email ?? ""} />;
}
