/** Values the test refers to as "ที่ setup ไว้" — footer and profile read from here. */
export const siteConfig = {
  address: {
    th: "เลขที่ 199 อาคารคอลัมน์ ทาวเวอร์ ชั้น 12 ถนนรัชดาภิเษก แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
    en: "199 Column Tower, 12th Floor, Ratchadaphisek Rd., Khlong Toei, Bangkok 10110, Thailand",
  },
  phone: "+66 2 123 4567",
  email: "contact@webapp.co.th",
  lineUrl: "https://line.me/R/ti/p/@webapp",
} as const;

export const profileDefaults = {
  firstName: { th: "สมชาย", en: "Somchai" },
  lastName: { th: "ใจดี", en: "Jaidee" },
} as const;

/** tel: links must not contain spaces. */
export const phoneHref = `tel:${siteConfig.phone.replace(/\s/g, "")}`;
export const mailHref = `mailto:${siteConfig.email}`;
