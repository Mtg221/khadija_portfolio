import { readPortfolioData } from "@/lib/storage";
import { PortfolioView } from "@/components/PortfolioView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPortfolioData();
  return <PortfolioView data={data} />;
}
