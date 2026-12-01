import { isAdminAuthenticated } from "@/lib/auth";
import { readMessages, readPortfolioData } from "@/lib/storage";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const data = await readPortfolioData();
  const messages = authenticated ? await readMessages() : [];

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialData={data}
      initialMessages={messages}
    />
  );
}
