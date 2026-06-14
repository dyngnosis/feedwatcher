import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function ListsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      subscriptions: { include: { list: { include: { owner: true } } } },
      ownedLists: true,
    },
  });

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Reading Lists</h1>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">Subscribed Lists</h2>
        {user?.subscriptions.length === 0 ? (
          <p className="text-gray-500 text-sm">No subscriptions yet.</p>
        ) : (
          <ul className="space-y-2">
            {user?.subscriptions.map((sub) => (
              <li key={sub.id} className="border rounded p-3">
                <p className="font-medium">{sub.list.name}</p>
                <p className="text-sm text-gray-500">by {sub.list.owner.name ?? sub.list.owner.email}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">My Lists</h2>
        {user?.ownedLists.length === 0 ? (
          <p className="text-gray-500 text-sm">You haven&apos;t created any lists yet.</p>
        ) : (
          <ul className="space-y-2">
            {user?.ownedLists.map((list) => (
              <li key={list.id} className="border rounded p-3">
                <p className="font-medium">{list.name}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
