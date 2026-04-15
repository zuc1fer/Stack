import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { stockManagerApi } from "../../api/stockManagerApi";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { StatCard } from "../../components/ui/StatCard";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency, formatDate, titleCase } from "../../lib/format";


export function DashboardPage() {
  const { session } = useAuth();
  const overviewQuery = useQuery({
    queryKey: ["dashboard", session?.business.id],
    queryFn: () => stockManagerApi.getDashboardOverview(session!.access_token),
    enabled: Boolean(session),
  });

  if (overviewQuery.isLoading) {
    return <div className="surface">Loading dashboard...</div>;
  }

  if (overviewQuery.isError || !overviewQuery.data || !session) {
    return <div className="surface error-banner">Unable to load the dashboard right now.</div>;
  }

  const overview = overviewQuery.data;

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Inventory overview for {overview.business_name}</h1>
          <p className="muted-text">
            This page demonstrates a common admin summary screen: KPIs, alerts, charts,
            and recent activity.
          </p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard label="Products" value={String(overview.total_products)} />
        <StatCard label="Suppliers" value={String(overview.total_suppliers)} />
        <StatCard label="Units in stock" value={String(overview.total_stock_units)} />
        <StatCard
          label="Inventory value"
          value={formatCurrency(Number(overview.inventory_value), session.business.currency)}
        />
        <StatCard
          label="Low stock items"
          value={String(overview.low_stock_count)}
          tone={overview.low_stock_count > 0 ? "warning" : "default"}
        />
      </section>

      <div className="dashboard-grid">
        <Card
          title="Stock snapshot"
          description="Comparing current quantity against reorder level makes the chart useful, not just decorative."
        >
          {overview.stock_snapshot.length === 0 ? (
            <EmptyState
              title="No products yet"
              description="Add a few products to see stock-level comparisons here."
            />
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={overview.stock_snapshot}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="quantity_in_stock" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="reorder_level" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Low stock alerts"
          description="These are the items that have crossed their reorder threshold."
        >
          {overview.low_stock_items.length === 0 ? (
            <EmptyState
              title="No alerts"
              description="Every tracked product is currently above its reorder level."
            />
          ) : (
            <div className="table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>On hand</th>
                    <th>Reorder at</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.low_stock_items.map((item) => (
                    <tr key={item.id} className="table-row--warning">
                      <td>{item.name}</td>
                      <td>{item.sku}</td>
                      <td>{item.quantity_in_stock}</td>
                      <td>{item.reorder_level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card
          title="Recent movements"
          description="A lightweight activity feed is typical in dashboards like this."
          className="card--full"
        >
          {overview.recent_movements.length === 0 ? (
            <EmptyState
              title="No movements yet"
              description="Restock or sell inventory to build an audit trail."
            />
          ) : (
            <div className="movement-list">
              {overview.recent_movements.map((movement) => (
                <div key={movement.id} className="movement-item">
                  <div>
                    <strong>{movement.product_name}</strong>
                    <p className="muted-text">{formatDate(movement.created_at)}</p>
                  </div>
                  <div className="movement-item__meta">
                    <span className={`status-chip status-chip--${movement.movement_type}`}>
                      {titleCase(movement.movement_type)}
                    </span>
                    <strong>
                      {movement.movement_type === "sale" ? "-" : ""}
                      {movement.quantity}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
