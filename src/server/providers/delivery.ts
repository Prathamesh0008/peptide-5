export type FulfilmentStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "dispatched"
  | "delivered"
  | "cancelled";

export const FULFILMENT_STEPS: { status: FulfilmentStatus; label: string }[] = [
  { status: "placed", label: "Placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "packed", label: "Packed" },
  { status: "dispatched", label: "Dispatched" },
  { status: "delivered", label: "Delivered" },
];

export function describeFulfilmentStatus(status: FulfilmentStatus): string {
  switch (status) {
    case "placed":
      return "Order saved in local SQLite database.";
    case "confirmed":
      return "Order confirmed for simulated dispatch workflow.";
    case "packed":
      return "Demo reference packs marked packed.";
    case "dispatched":
      return "Simulated parcel handed over to placeholder courier.";
    case "delivered":
      return "Simulated delivery completed.";
    case "cancelled":
      return "Order cancelled by customer or admin.";
  }
}

export function getStepIndex(status: FulfilmentStatus): number {
  if (status === "cancelled") return -1;
  return FULFILMENT_STEPS.findIndex((s) => s.status === status);
}
