export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Cuadra";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51999999999";
export const whatsappLink = (text = `Hola, quiero información sobre ${APP_NAME}`) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
