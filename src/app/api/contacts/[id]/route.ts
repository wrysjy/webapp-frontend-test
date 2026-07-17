import { NextResponse } from "next/server";
import { removeContact } from "@/lib/contacts";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!removeContact(id)) {
    return NextResponse.json({ message: "Contact not found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
