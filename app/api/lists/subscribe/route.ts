import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const next = searchParams.get("next") || "/lists";

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  const list = await prisma.readingList.findUnique({
    where: { shareToken: token },
  });

  if (!list || !list.isPublic) {
    return NextResponse.json({ error: "List not found" }, { status: 404 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await prisma.readingListSubscription.upsert({
    where: { userId_listId: { userId: user.id, listId: list.id } },
    create: { userId: user.id, listId: list.id },
    update: {},
  });

  // Redirect user after successful subscription
  if (next) {
    redirect(next);
  }
  return NextResponse.json({ success: true });
}
