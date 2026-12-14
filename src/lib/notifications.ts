import { prisma } from "./prisma";

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Provider-ready dispatcher:
 * - Always writes to NotificationLog (visible in Customer & Shop Notification Centers)
 * - Generates a WhatsApp click-to-send URL
 * - Ready to plug into WhatsApp Cloud API or Twilio when env vars are set
 */
export async function dispatchNotification(params: {
  shopId: string;
  customerId: string;
  customerPhone: string;
  type: "SERVICE_REMINDER" | "LOST_CUSTOMER" | "SLOW_DAY_PROMO" | "LEVEL_UP" | "REFERRAL_SKIP";
  title: string;
  message: string;
  channel?: "IN_APP" | "WHATSAPP" | "SMS";
}) {
  const whatsappUrl = buildWhatsAppUrl(params.customerPhone, params.message);
  const channel = params.channel ?? "WHATSAPP";

  // Adapter hook for production WhatsApp Cloud API
  if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    try {
      await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: params.customerPhone.replace(/[^\d]/g, ""),
            type: "text",
            text: { body: params.message },
          }),
        }
      );
    } catch (err) {
      console.error("[Lunex Notification Adapter] WhatsApp Cloud send failed:", err);
    }
  }

  return prisma.notificationLog.create({
    data: {
      shopId: params.shopId,
      customerId: params.customerId,
      channel,
      type: params.type,
      title: params.title,
      message: params.message,
      whatsappUrl,
      status: "SENT",
    },
  });
}
