import { NextResponse } from "next/server";
import {
  DEFAULT_PAGE_SIZE,
  createContact,
  listContacts,
  MAX_CONTACTS,
} from "@/lib/contacts";
import { hasErrors, validateContactForm } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = Number(searchParams.get("page") ?? 1);
  const pageSize = Number(searchParams.get("pageSize") ?? DEFAULT_PAGE_SIZE);
  const search = searchParams.get("search") ?? "";

  return NextResponse.json(
    listContacts({
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize:
        Number.isFinite(pageSize) && pageSize > 0 && pageSize <= MAX_CONTACTS
          ? pageSize
          : DEFAULT_PAGE_SIZE,
      search,
    }),
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body", code: "submitFailed" },
      { status: 400 },
    );
  }

  const { firstName = "", lastName = "", age = "" } = (body ?? {}) as Record<
    string,
    unknown
  >;

  const values = {
    firstName: String(firstName),
    lastName: String(lastName),
    age: String(age),
  };

  // The client validates too; this guards the API against direct calls.
  const errors = validateContactForm(values);
  if (hasErrors(errors)) {
    return NextResponse.json(
      { message: "Validation failed", code: "submitFailed", errors },
      { status: 400 },
    );
  }

  const contact = createContact({
    firstName: values.firstName,
    lastName: values.lastName,
    age: Number(values.age),
  });

  return NextResponse.json(contact, { status: 201 });
}
