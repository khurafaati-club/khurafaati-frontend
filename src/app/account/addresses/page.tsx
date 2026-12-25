import type { Metadata } from "next";
import { AccountFrame } from "@/components/AccountFrame";
import { AddressBook } from "@/components/AddressBook";
import { getAddressBook } from "@/lib/addresses";
import { requireCustomer } from "@/lib/session";

export const metadata: Metadata = { title: "Saved addresses", robots: { index: false } };

export default function AddressesPage() {
  return (
    <AccountFrame active="addresses" title="Saved addresses" intro="Save them now for a quicker checkout later.">
      <Addresses />
    </AccountFrame>
  );
}

async function Addresses() {
  const customer = await requireCustomer("/account/addresses");
  const book = await getAddressBook();
  return <AddressBook {...book} customer={{ name: customer.name ?? "", phone: customer.phone }} />;
}
