import type { Size } from "./products";

/**
 * SAMPLE ORDERS — shown on the account, tracking and order pages until real
 * orders come from your backend (Shopify, or Razorpay + your own database).
 * Those pages say so with a preview notice. Delete this file once orders are live.
 */
export type OrderStep = "placed" | "packed" | "shipped" | "out_for_delivery" | "delivered";

export type SampleOrder = {
  id: string;
  phone: string;
  placedOn: string;
  status: { label: string; tone: "sky" | "mint" | "peach" };
  eta?: string;
  exchangeUntil?: string;
  step: OrderStep;
  timeline: Partial<Record<OrderStep, string>>;
  courier?: { name: string; awb: string };
  items: { slug: string; size: Size; qty: number }[];
  payment: string;
  address: string[];
};

export const STEPS: { id: OrderStep; label: string }[] = [
  { id: "placed", label: "Order placed" },
  { id: "packed", label: "Packed" },
  { id: "shipped", label: "Shipped" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
];

const ADDRESS = ["[Full name]", "[Flat / house no.], [Street, area]", "[City], [State] – [PIN]", "+91 98XXX XX321"];

export const SAMPLE_ORDERS: SampleOrder[] = [
  {
    id: "KH100231",
    phone: "9800000321",
    placedOn: "8 Dec",
    status: { label: "Shipped · arriving Thu, 12 Dec", tone: "sky" },
    eta: "Thursday, 12 Dec",
    step: "shipped",
    timeline: { placed: "8 Dec, 4:12 pm", packed: "9 Dec, 11:30 am", shipped: "9 Dec, 6:05 pm · left the Mumbai hub" },
    courier: { name: "[Courier]", awb: "[XXXXXXXXXX]" },
    items: [
      { slug: "thoda-khurafaati-hoodie", size: "M", qty: 1 },
      { slug: "kuch-bhi-karu", size: "L", qty: 1 },
    ],
    payment: "UPI",
    address: ADDRESS,
  },
  {
    id: "KH100198",
    phone: "9800000321",
    placedOn: "21 Nov",
    status: { label: "Delivered on 25 Nov", tone: "mint" },
    exchangeUntil: "2 Dec",
    step: "delivered",
    timeline: { placed: "21 Nov", packed: "22 Nov", shipped: "22 Nov", out_for_delivery: "25 Nov", delivered: "25 Nov, 2:40 pm" },
    courier: { name: "[Courier]", awb: "[XXXXXXXXXX]" },
    items: [{ slug: "aalsi-club-hoodie", size: "L", qty: 1 }],
    payment: "Cash on delivery",
    address: ADDRESS,
  },
  {
    id: "KH100120",
    phone: "9800000321",
    placedOn: "2 Oct",
    status: { label: "Exchanged · size M → L", tone: "peach" },
    step: "delivered",
    timeline: { placed: "2 Oct", packed: "3 Oct", shipped: "3 Oct", out_for_delivery: "6 Oct", delivered: "6 Oct" },
    items: [{ slug: "hey-duck", size: "L", qty: 1 }],
    payment: "UPI",
    address: ADDRESS,
  },
];

export function getSampleOrder(id: string) {
  return SAMPLE_ORDERS.find((o) => o.id.toLowerCase() === id.trim().replace(/^#/, "").toLowerCase());
}
