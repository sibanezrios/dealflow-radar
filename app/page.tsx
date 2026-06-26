import { loadDealflow } from "./lib/deals";
import { Hero } from "./components/Hero";
import { PageContent } from "./components/PageContent";

export default async function Home() {
  const { deals, run, generated_at } = await loadDealflow();

  return (
    <main className="flex w-full min-w-0 flex-col overflow-x-clip">
      <Hero run={run} generatedAt={generated_at} />
      <PageContent deals={deals} run={run} />
    </main>
  );
}
