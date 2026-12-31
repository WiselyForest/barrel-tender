import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

type Order = {
  id: string;
  user_id: string;
  customer_name: string;
  phone: string;
  delivery_address: Record<string, string | null>;
  subtotal: number;
  discount: number;
  total: number;
  payment_status: "pending" | "confirmed" | "refunded" | string;
  status: "pending" | "confirmed" | "preparing" | "dispatched" | "delivered" | "cancelled" | string;
  created_at: string;
};
type OrderItem = { order_id: string; product_name: string; quantity: number; line_total: number };
type PaymentFilter = "all" | "pending" | "confirmed" | "refunded";
type FulfilmentFilter = "all" | "pending" | "confirmed" | "preparing" | "dispatched" | "delivered" | "cancelled";

const money = (value: number) => "₹" + Number(value || 0).toLocaleString("en-IN");
const dateTime = (value: string) => new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const fulfilmentStatuses = ["pending", "confirmed", "preparing", "dispatched", "delivered", "cancelled"];
const paymentStatuses = ["pending", "confirmed", "refunded"];

export default function AdminDashboard({ onClose }: { onClose: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [statusFilter, setStatusFilter] = useState<FulfilmentFilter>("all");
  const [busy, setBusy] = useState("");
  const [expanded, setExpanded] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = async (quiet = false) => {
    if (!supabase) {
      setError("Supabase is not configured. Add the project URL and publishable key in the deployment environment.");
      setLoading(false);
      return;
    }
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");

    const { data, error: ordersError } = await supabase
      .from("orders")
      .select("id,user_id,customer_name,phone,delivery_address,subtotal,discount,total,payment_status,status,created_at")
      .order("created_at", { ascending: false });

    if (ordersError) {
      setError(ordersError.message);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    const rows = (data || []) as Order[];
    setOrders(rows);
    if (rows.length) {
      const { data: lines, error: itemError } = await supabase
        .from("order_items")
        .select("order_id,product_name,quantity,line_total")
        .in("order_id", rows.map((order) => order.id));
      if (itemError) setError(itemError.message);
      else setItems((lines || []) as OrderItem[]);
    } else {
      setItems([]);
    }
    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    void load();
    // Initial fetch only. Refresh is user controlled.
  }, []);

  const filteredOrders = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      const searchable = [
        order.customer_name,
        order.phone,
        order.id,
        order.status,
        order.payment_status,
        Object.values(order.delivery_address || {}).filter(Boolean).join(" "),
      ].join(" ").toLowerCase();
      return (!needle || searchable.includes(needle))
        && (paymentFilter === "all" || order.payment_status === paymentFilter)
        && (statusFilter === "all" || order.status === statusFilter);
    });
  }, [orders, query, paymentFilter, statusFilter]);

  const paidRevenue = orders
    .filter((order) => order.payment_status === "confirmed" && order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
  const awaitingPayment = orders.filter((order) => order.payment_status === "pending").length;

  const exportCsv = () => {
    const headings = ["Order ID", "Order Date", "Customer", "Phone", "Delivery Address", "Products", "Subtotal", "Discount", "Total", "Payment Status", "Fulfilment Status"];
    const rows = filteredOrders.map((order) => {
      const address = Object.values(order.delivery_address || {}).filter(Boolean).join(", ");
      const products = items.filter((item) => item.order_id === order.id)
        .map((item) => item.product_name + " x" + item.quantity).join("; ");
      return [order.id, dateTime(order.created_at), order.customer_name, order.phone, address, products,
        order.subtotal, order.discount, order.total, order.payment_status, order.status];
    });
    const quote = (value: unknown) => '"' + String(value ?? "").replace(/"/g, '""') + '"';
    const csv = [headings, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "barrel-tender-orders-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const updateOrder = async (id: string, patch: Partial<Pick<Order, "payment_status" | "status">>) => {
    if (!supabase) return;
    setBusy(id);
    setError("");
    const { error: updateError } = await supabase
      .from("orders")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (updateError) {
      setError(updateError.message);
    } else {
      setOrders((current) => current.map((order) => order.id === id ? { ...order, ...patch } : order));
    }
    setBusy("");
  };

  return (
    <section className="admin-dashboard" aria-label="Private order management">
      <div className="admin-top">
        <div>
          <span className="section-label">BARREL TENDER / PRIVATE</span>
          <h2>Order desk</h2>
          <p>Orders, payment checks and fulfilment in one place.</p>
        </div>
        <button className="admin-close" onClick={onClose}>CLOSE ×</button>
      </div>

      <div className="admin-stats" aria-label="Order summary">
        <article className="admin-stat-card">
          <span>TOTAL ORDERS</span>
          <strong>{loading ? "…" : orders.length.toLocaleString("en-IN")}</strong>
          <small>All recorded orders</small>
        </article>
        <article className="admin-stat-card">
          <span>CONFIRMED REVENUE</span>
          <strong>{loading ? "…" : money(paidRevenue)}</strong>
          <small>Payments marked confirmed</small>
        </article>
        <article className="admin-stat-card">
          <span>AWAITING PAYMENT</span>
          <strong>{loading ? "…" : awaitingPayment.toLocaleString("en-IN")}</strong>
          <small>Payment still pending</small>
        </article>
      </div>

      <div className="admin-section-heading">
        <div>
          <h3>All orders</h3>
          <p>{filteredOrders.length} of {orders.length} orders shown</p>
        </div>
        <span className="admin-updated">{lastUpdated ? "Updated " + lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "Awaiting first sync"}</span>
      </div>

      <div className="admin-tools">
        <label className="admin-search">
          <span className="sr-only">Search orders</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, phone, address or order ID" />
        </label>
        <label className="admin-filter">
          <span className="sr-only">Filter payment status</span>
          <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value as PaymentFilter)}>
            <option value="all">All payments</option>
            <option value="pending">Payment pending</option>
            <option value="confirmed">Paid / confirmed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
        <label className="admin-filter">
          <span className="sr-only">Filter fulfilment status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as FulfilmentFilter)}>
            <option value="all">All fulfilment</option>
            {fulfilmentStatuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
          </select>
        </label>
        <button className="admin-tool-button" onClick={exportCsv} disabled={loading || filteredOrders.length === 0}>↓ EXPORT CSV</button>
        <button className="admin-tool-button admin-refresh" onClick={() => void load(true)} disabled={loading || refreshing}>{refreshing ? "REFRESHING…" : "↻ REFRESH"}</button>
      </div>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {loading ? (
        <div className="admin-empty"><strong>Loading your order book</strong><span>Fetching the latest saved orders.</span></div>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-empty">
          <strong>{orders.length === 0 ? "No orders just yet" : "No matching orders"}</strong>
          <span>{orders.length === 0 ? "New customer orders will appear here once they are saved." : "Try changing your search or filters."}</span>
          {orders.length > 0 && <button className="admin-tool-button" onClick={() => { setQuery(""); setPaymentFilter("all"); setStatusFilter("all"); }}>CLEAR FILTERS</button>}
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ORDER / DATE</th>
                <th>CUSTOMER</th>
                <th>PRODUCTS</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>FULFILMENT</th>
                <th aria-label="Expand order" />
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const orderItems = items.filter((item) => item.order_id === order.id);
                const isExpanded = expanded === order.id;
                return (
                  <tr key={order.id} className={isExpanded ? "admin-row-expanded" : ""}>
                    <td data-label="ORDER / DATE">
                      <button className="admin-order-id" onClick={() => setExpanded(isExpanded ? "" : order.id)}>
                        <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
                        <small>{dateTime(order.created_at)}</small>
                      </button>
                    </td>
                    <td data-label="CUSTOMER">
                      <div className="admin-customer-cell"><strong>{order.customer_name}</strong><a href={"tel:" + order.phone}>{order.phone}</a></div>
                    </td>
                    <td data-label="PRODUCTS">
                      <div className="admin-product-cell">
                        {orderItems.length ? orderItems.map((item) => <span key={item.order_id + item.product_name}>{item.product_name} × {item.quantity}</span>) : <span>Items unavailable</span>}
                      </div>
                    </td>
                    <td data-label="AMOUNT"><strong className="admin-amount">{money(order.total)}</strong></td>
                    <td data-label="PAYMENT"><span className={"admin-status status-" + order.payment_status}>{order.payment_status}</span></td>
                    <td data-label="FULFILMENT"><span className={"admin-status status-" + order.status}>{order.status}</span></td>
                    <td data-label="DETAILS"><button className="admin-expand" aria-label={(isExpanded ? "Hide" : "Show") + " details for order " + order.id.slice(0, 8)} onClick={() => setExpanded(isExpanded ? "" : order.id)}>{isExpanded ? "−" : "+"}</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredOrders.filter((order) => expanded === order.id).map((order) => (
            <section className="admin-expanded-panel" key={order.id} aria-label="Order details">
              <div className="admin-detail-grid">
                <div><span>DELIVERY ADDRESS</span><p>{Object.values(order.delivery_address || {}).filter(Boolean).join(", ") || "No address saved"}</p></div>
                <div><span>ORDER BREAKDOWN</span><p>Subtotal {money(order.subtotal)} · Discount {money(order.discount)} · Total {money(order.total)}</p></div>
                <div><span>ORDERED ITEMS</span><p>{items.filter((item) => item.order_id === order.id).map((item) => item.product_name + " × " + item.quantity + " (" + money(item.line_total) + ")").join(" · ") || "No line items saved"}</p></div>
              </div>
              <div className="admin-edit-row">
                <label>PAYMENT STATUS
                  <select disabled={busy === order.id} value={order.payment_status} onChange={(event) => void updateOrder(order.id, { payment_status: event.target.value })}>
                    {paymentStatuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                  </select>
                </label>
                <label>FULFILMENT STATUS
                  <select disabled={busy === order.id} value={order.status} onChange={(event) => void updateOrder(order.id, { status: event.target.value })}>
                    {fulfilmentStatuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                  </select>
                </label>
                {busy === order.id && <span className="admin-saving">Saving changes…</span>}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
