"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, XCircle } from "lucide-react";
import { cancelBookingAdminAction } from "./actions";

export function CancelBookingButton({ bookingId, appointmentId }: { bookingId: string; appointmentId: string }) {
  const t = useTranslations("dashboard.bookings");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleCancel() {
    if (!confirm(t("confirmCancel"))) return;
    startTransition(async () => {
      const result = await cancelBookingAdminAction(bookingId, appointmentId);
      if (result.ok) router.refresh();
      else alert(result.message ?? "Error");
    });
  }

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={pending}
      title={t("cancel")}
      className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-50"
    >
      {pending ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={14} />}
    </button>
  );
}
