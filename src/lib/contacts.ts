/**
 * Kontak dan media sosial resmi Dindelion Hijab (Bab 6 bagian AB).
 * Menjadi nilai bawaan bila admin belum mengisi profil toko di Settings.
 * Perubahan berkelanjutan cukup dilakukan sekali di Settings admin, lalu
 * otomatis tersinkronisasi ke seluruh website lewat profil toko.
 */
export const DEFAULT_CONTACTS = {
  whatsapp: "085882076908",
  email: "dindelionhijab@gmail.com",
  instagram: "https://www.instagram.com/dindelionhijab?fqnt=MXExMXdrbWtuZjNsNA==",
  tiktok: "https://www.tiktok.com/@dindelionhijab?_r=1&_t=ZS-9CALiqMkVJF",
} as const;

export interface Contacts {
  whatsapp: string;
  email: string;
  instagram: string;
  tiktok: string;
}

/** Nomor WhatsApp dalam format internasional untuk tautan wa.me. */
export function whatsappLink(number: string): string {
  const digits = number.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

/** Alamat surel yang aman untuk atribut href mailto. */
export function mailtoLink(email: string): string {
  return `mailto:${email}`;
}

/** Gabungkan profil toko dari database dengan nilai bawaan kontak resmi. */
export function resolveContacts(store: Partial<Contacts> | null | undefined): Contacts {
  return {
    whatsapp: store?.whatsapp?.trim() || DEFAULT_CONTACTS.whatsapp,
    email: store?.email?.trim() || DEFAULT_CONTACTS.email,
    instagram: store?.instagram?.trim() || DEFAULT_CONTACTS.instagram,
    tiktok: store?.tiktok?.trim() || DEFAULT_CONTACTS.tiktok,
  };
}
