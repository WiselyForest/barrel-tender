import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

type Order = { id:string; user_id:string; customer_name:string; phone:string; delivery_address:Record<string,string|null>; subtotal:number; discount:number; total:number; payment_status:string; status:string; created_at:string };
type OrderItem = { order_id:string; product_name:string; quantity:number; line_total:number };
const statuses=["pending","confirmed","preparing","dispatched","delivered","cancelled"];
const money=(v:number)=>"₹"+Number(v||0).toLocaleString("en-IN");

export default function AdminDashboard({onClose}:{onClose:()=>void}) {
  const [orders,setOrders]=useState<Order[]>([]);
  const [items,setItems]=useState<OrderItem[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState("");
  const [expanded,setExpanded]=useState("");
  const load=async()=>{
    if(!supabase)return;
    setLoading(true);setError("");
    const {data,error}=await supabase.from("orders").select("*").order("created_at",{ascending:false});
    if(error){setError(error.message);setLoading(false);return;}
    const rows=(data||[]) as Order[];setOrders(rows);
    if(rows.length){const {data:lines,error:lineError}=await supabase.from("order_items").select("*").in("order_id",rows.map(x=>x.id));if(lineError)setError(lineError.message);else setItems((lines||[]) as OrderItem[]);}else setItems([]);
    setLoading(false);
  };
  useEffect(()=>{void load();},[]);
  const filtered=useMemo(()=>orders.filter(o=>(o.customer_name+" "+o.phone+" "+o.id+" "+o.status+" "+o.payment_status).toLowerCase().includes(query.toLowerCase())),[orders,query]);
  const revenue=orders.filter(o=>o.payment_status==="confirmed"&&o.status!=="cancelled").reduce((s,o)=>s+o.total,0);
  const exportCsv=()=>{
    const rows=[["Order ID","Date","Customer","Phone","Address","Items","Subtotal","Discount","Total","Payment","Status"],...filtered.map(o=>[o.id,new Date(o.created_at).toLocaleString("en-IN"),o.customer_name,o.phone,Object.values(o.delivery_address||{}).filter(Boolean).join(", "),items.filter(i=>i.order_id===o.id).map(i=>i.product_name+" x"+i.quantity).join("; "),o.subtotal,o.discount,o.total,o.payment_status,o.status])];
    const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));const a=document.createElement("a");a.href=url;a.download="barrel-tender-orders.csv";a.click();URL.revokeObjectURL(url);
  };
  const update=async(id:string,patch:Partial<Order>)=>{
    if(!supabase)return;setBusy(id);const {error}=await supabase.from("orders").update({...patch,updated_at:new Date().toISOString()}).eq("id",id);
    if(error)setError(error.message);else setOrders(old=>old.map(o=>o.id===id?{...o,...patch}:o));setBusy("");
  };
  return <section className="admin-dashboard">
    <div className="admin-top"><div><span className="section-label">BARrel TENDER / PRIVATE</span><h2>Order desk</h2><p>Live orders, payment checks and fulfilment.</p></div><button className="admin-close" onClick={onClose}>CLOSE ×</button></div>
    <div className="admin-stats"><article><span>ORDERS</span><strong>{orders.length}</strong></article><article><span>CONFIRMED REVENUE</span><strong>{money(revenue)}</strong></article><article><span>AWAITING PAYMENT</span><strong>{orders.filter(o=>o.payment_status==="pending").length}</strong></article></div>
    <div className="admin-tools"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search customer, phone or order ID"/><button onClick={exportCsv}>EXPORT CSV ↗</button><button onClick={()=>void load()}>REFRESH</button></div>
    {loading?<p className="cart-note">Loading orders…</p>:error?<p className="cart-note">{error}</p>:filtered.length===0?<p className="cart-note">No matching orders yet.</p>:filtered.map(o=><article className="admin-order" key={o.id}>
      <button className="admin-order-head" onClick={()=>setExpanded(expanded===o.id?"":o.id)}><span><strong>{o.customer_name}</strong><small>{new Date(o.created_at).toLocaleString("en-IN")} · {o.id.slice(0,8)}</small></span><span><strong>{money(o.total)}</strong><small>{o.status.toUpperCase()} / {o.payment_status.toUpperCase()}</small></span><b>{expanded===o.id?"−":"＋"}</b></button>
      {expanded===o.id&&<div className="admin-order-detail"><p><b>Phone:</b> {o.phone}</p><p><b>Delivery:</b> {Object.values(o.delivery_address||{}).filter(Boolean).join(", ")}</p><p><b>Items:</b> {items.filter(i=>i.order_id===o.id).map(i=>i.product_name+" × "+i.quantity+" ("+money(i.line_total)+")").join(" · ")||"No items found"}</p><p>Subtotal {money(o.subtotal)} · Discount {money(o.discount)} · Total {money(o.total)}</p>
        <div className="admin-edit-row"><label>PAYMENT<select disabled={busy===o.id} value={o.payment_status} onChange={e=>void update(o.id,{payment_status:e.target.value})}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="refunded">Refunded</option></select></label><label>ORDER STATUS<select disabled={busy===o.id} value={o.status} onChange={e=>void update(o.id,{status:e.target.value})}>{statuses.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label></div>
      </div>}
    </article>)}
  </section>;
}
