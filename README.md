# Abbon Website Test

แบบทดสอบ front-end ของ Abbon — เว็บแอปรองรับ 2 ภาษา (ไทย/อังกฤษ) พร้อมระบบจัดการรายชื่อผู้ติดต่อ

## การรัน

```bash
npm install
npm run dev      # http://localhost:3000 (redirect ไป /th)
```

คำสั่งอื่น: `npm run build` (production build), `npm run lint`

## Stack และเหตุผล

| เลือกใช้ | เหตุผล |
| --- | --- |
| **Next.js 16 (App Router) + TypeScript** | ตามภาษาที่สมัคร รองรับทั้งหน้าเว็บและ mock API ในโปรเจกต์เดียว |
| **next-intl** (`/[locale]` routing) | เป็นวิธีทำ i18n มาตรฐานของ App Router ภาษาอยู่ใน URL (`/th`, `/en`) แชร์ลิงก์แล้วได้ภาษาเดิม |
| **Tailwind CSS v4** | คุม responsive/mobile ได้เร็ว ไม่ต้องพึ่ง component library |
| **Route Handlers** (`/api/contacts`) | จำลอง REST API จริง — search/pagination ทำฝั่ง server และมี error case ให้ modal แสดงได้จริง |

ข้อมูลผู้ติดต่อเก็บใน memory ฝั่ง server (`src/lib/contacts.ts`) สุ่ม 100 รายชื่อตอนเริ่มต้น จะรีเซ็ตเมื่อ restart server

## โครงสร้างหลัก

```
messages/{th,en}.json          ข้อความทั้งหมดทั้ง 2 ภาษา
src/i18n/                      routing, navigation, request config ของ next-intl
src/proxy.ts                   middleware ของ next-intl (Next.js 16 ใช้ชื่อ proxy.ts)
src/config/site.ts             ที่อยู่ / เบอร์โทร / email / Line ที่ footer ใช้
src/lib/contacts.ts            in-memory store + seed 100 รายชื่อ
src/lib/validation.ts          validate ที่ client และ server ใช้ร่วมกัน
src/context/                   ProfileContext (รูป+ชื่อ), SidebarContext
src/components/layout/         Navbar, Sidebar, Footer, AppShell, LocaleSwitcher
src/components/contact/        ContactList, ContactForm
src/app/[locale]/              หน้า Home, contact/list, contact/create
src/app/api/contacts/          GET (search+pagination), POST, DELETE
```

## Requirement checklist

| # | Requirement | ทำที่ไหน |
| --- | --- | --- |
| 1 | รองรับ 2 ภาษา | next-intl, `/th` + `/en`, `messages/*.json` |
| 2 | รองรับ mobile size | Tailwind breakpoints ทุก component (ทดสอบที่ 375px) |
| 3a | Logo กดกลับหน้า Home | `Navbar.tsx` |
| 3b | รูปโปรไฟล์ แสดง + แก้ไขได้ | `ProfileAvatar.tsx` + `ProfileContext` (เก็บ localStorage) |
| 3c | ชื่อ - สกุล | `Navbar.tsx` |
| 3d | เปลี่ยนภาษา | `LocaleSwitcher.tsx` — สลับแล้วอยู่หน้าเดิม |
| 4a | Hamburger เปิด/ปิด | `Navbar.tsx` + `SidebarContext` |
| 4b | แสดงบน navbar ใน mobile | `Sidebar.tsx` (drawer + backdrop) |
| 4c-i | Home | `Sidebar.tsx` |
| 4c-ii | Contact → List / Create | เมนูย่อยแบบ accordion กางเองเมื่ออยู่ในหน้า contact |
| 4c-iii | Current Location | `navigator.geolocation` → เปิด Google Maps tab ใหม่ (มี fallback เมื่อถูกปฏิเสธสิทธิ์) |
| 5a-d | Footer: address, tel:, mailto:, Line | `Footer.tsx` อ่านค่าจาก `src/config/site.ts` |
| 6 | หน้า Home: รูปโปรไฟล์ + ชื่อ-สกุล | `ProfileCard.tsx` — ใช้ state เดียวกับ navbar |
| 7a | แสดง list random (ชื่อ, อายุ) | `contacts.ts` seed 100 รายชื่อ |
| 7b | Pagination (20/หน้า, max 100) | `ContactList.tsx` + pagination ฝั่ง server |
| 7c | Delete | `DELETE /api/contacts/[id]` + modal ยืนยัน |
| 7d | Search 3 ตัวอักษร + clear | debounce 300ms, น้อยกว่า 3 ตัวแสดง list เดิม |
| 8a-b | Validate ชื่อ (string) / อายุ (number) | `validation.ts` (รองรับชื่อภาษาไทย) |
| 8c | Submit + success/error modal | `ContactForm.tsx` + `Modal.tsx` |
| 8d | กลับหน้า Contact List | กด OK ใน success modal |

## รายละเอียดที่ใส่ใจเพิ่ม

- **รูปโปรไฟล์ sync กัน** — navbar กับหน้า Home อ่าน/เขียน state เดียวกัน แก้ที่ไหนก็เปลี่ยนทั้งคู่ และค้างอยู่หลัง reload
- **ลบรายการสุดท้ายของหน้าสุดท้าย** — ระบบถอยกลับหน้าก่อนหน้าให้เอง ไม่ค้างหน้าว่าง
- **Search แข่งกัน** — ใช้ `AbortController` กันผลลัพธ์เก่าตอบทับผลใหม่
- **Validate สองชั้น** — client และ server ใช้ logic เดียวกัน เรียก API ตรงๆ ก็ยัง validate
- **Accessibility** — `aria-label`/`aria-expanded`/`role="alert"`, modal ปิดด้วย Esc และ focus เข้า dialog
