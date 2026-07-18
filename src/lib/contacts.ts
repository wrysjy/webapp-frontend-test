import type { Contact } from "@/types/contact";

export const MAX_CONTACTS = 100;
export const DEFAULT_PAGE_SIZE = 20;
export const MIN_SEARCH_LENGTH = 3;

const FIRST_NAMES = [
  "Somchai",
  "Suda",
  "Anan",
  "Kanya",
  "Prayut",
  "Malee",
  "Wichai",
  "Nattaya",
  "Chaiwat",
  "Ploy",
  "Thanaporn",
  "Kittipong",
  "Siriporn",
  "Naruemon",
  "Pornchai",
  "Arisa",
  "Decha",
  "Wanida",
  "Surachai",
  "Benjawan",
  "James",
  "Emma",
  "Oliver",
  "Sophia",
  "Liam",
  "Ava",
  "Noah",
  "Mia",
  "Ethan",
  "Isabella",
];

const LAST_NAMES = [
  "Jaidee",
  "Rakdee",
  "Sukjai",
  "Boonmee",
  "Wongsawat",
  "Srisuk",
  "Thongdee",
  "Chaiyaphum",
  "Phumipat",
  "Rattanakorn",
  "Saengthong",
  "Intharat",
  "Kaewkla",
  "Nopparat",
  "Suwannarat",
  "Smith",
  "Johnson",
  "Williams",
  "Brown",
  "Anderson",
  "Taylor",
  "Martinez",
  "Clark",
  "Lewis",
  "Walker",
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]) {
  return items[randomInt(0, items.length - 1)];
}

function seedContacts(count: number): Contact[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `seed-${index + 1}`,
    firstName: pick(FIRST_NAMES),
    lastName: pick(LAST_NAMES),
    age: randomInt(18, 70),
  }));
}

/**
 * In-memory store standing in for a database. Module scope keeps it alive
 * across requests within a server process; it resets on restart, which is
 * fine for this test app.
 *
 * The dev server hot-reloads modules, so the store is cached on globalThis to
 * survive reloads — otherwise deletes would silently reappear while editing.
 */
const globalStore = globalThis as typeof globalThis & {
  __webappContacts?: Contact[];
};

globalStore.__webappContacts ??= seedContacts(MAX_CONTACTS);

const store = globalStore.__webappContacts;

function matchesSearch(contact: Contact, search: string) {
  const haystack = `${contact.firstName} ${contact.lastName}`.toLowerCase();
  return haystack.includes(search.toLowerCase());
}

export function listContacts({
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  search = "",
}: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  // Searches shorter than the minimum are ignored so the API mirrors the
  // client rule: fewer than 3 characters shows the untouched list.
  const filtered =
    search.trim().length >= MIN_SEARCH_LENGTH
      ? store.filter((contact) => matchesSearch(contact, search.trim()))
      : store;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export function removeContact(id: string) {
  const index = store.findIndex((contact) => contact.id === id);
  if (index === -1) return false;
  store.splice(index, 1);
  return true;
}

export function createContact(input: {
  firstName: string;
  lastName: string;
  age: number;
}): Contact {
  const contact: Contact = {
    id: `new-${Date.now()}-${randomInt(1000, 9999)}`,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    age: input.age,
  };
  store.unshift(contact);
  return contact;
}

export function countContacts() {
  return store.length;
}
