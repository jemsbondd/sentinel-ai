import { notFound, redirect } from "next/navigation";
import { InventoryShell } from "../../inventory-chrome";
import { inventoryCopy, type Network } from "../../inventory";
import { isLocale } from "../../messages";
import { inventoryRequest } from "../../session";
import { TopologyGraph } from "../../topology-graph";

export default async function Topology({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = inventoryCopy[locale];
  const response = await inventoryRequest("/topology");
  if (!response || response.status === 401) redirect(`/${locale}/sign-in`);
  const graph: Network | null = response.ok ? await response.json() : null;

  return (
    <InventoryShell locale={locale} area="topology">
      {graph?.nodes.length ? <TopologyGraph locale={locale} graph={graph} />
        : <p className="panel inventory-panel" role="status">{graph ? t.empty : t.unavailable}</p>}
    </InventoryShell>
  );
}
