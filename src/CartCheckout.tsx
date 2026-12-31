import { useEffect, useMemo, useState } from "react";
import { cocktails, type Cocktail } from "./cocktails";
import { supabase, supabaseConfigured } from "./supabase";

type Item = Pick<Cocktail, "name" | "price" | "image"> & { qty: number };
type Address = { id: string; label: string; recipient_name: string; phone: string; line1: string; line2: string | null; city: string; state: string; postal_code: string; is_default: boolean };
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const cocktailsByName = new Map<string, Cocktail>(cocktails.map(c => [c.name, c]));

function loadCart(): Item[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem("barrel-tender-cart") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== "object" || entry === null) return [];
      const name = Reflect.get(entry, "name"), qty = Reflect.get(entry, "qty");
      const c = typeof name === "string" ? cocktailsByName.get(name) : undefined;
      return c && typeof qty === "number" && Number.isInteger(qty) && qty > 0 ? [{ name:c.name, price:c.price, image:c.image, qty }] : [];
    });
  } catch { return []; }
}

export default function CartCheckout() {
  const [cart, setCart] = useState<Item[]>(loadCart);
  const [open, setOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [accountPanel, setAccountPanel] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPanel, setAdminPanel] = useState(false);
  const [adminOrders, setAdminOrders] = useState<any[]>([]);
  const [adminSearch, setAdminSearch] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authMode, setAuthMode] = useState<"login"|"signup"|"otp">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [addressForm, setAddressForm] = useState({ label:"Home", recipient_name:"", phone:"", line1:"", line2:"", city:"", state:"", postal_code:"" });
  const [addingAddress, setAddingAddress] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const subtotal = useMemo(() => cart.reduce((s,x)=>s+x.price*x.qty,0),[cart]);
  const itemCount = useMemo(() => cart.reduce((s,x)=>s+x.qty,0),[cart]);
  const freeQty = Math.floor(itemCount/2);
  const discount = freeQty * 2299;
  const total = subtotal - discount;\n  const filteredAdminOrders = adminOrders.filter(o=>[o.id,o.customer_name,o.phone,o.status,o.payment_status].join(" ").toLowerCase().includes(adminSearch.toLowerCase()));\n  const adminRevenue = adminOrders.filter(o=>o.payment_status==="confirmed" && o.status!=="cancelled").reduce((sum,o)=>sum+Number(o.total||0),0);

  const loadRole = async (uid: string) => {\n    if (!supabase) return;\n    const { data } = await supabase.from("profiles").select("role").eq("id",uid).maybeSingle();\n    setIsAdmin(data?.role === "admin");\n  };\n  const refreshAdminOrders = async () => {\n    if (!supabase) return;\n    setAdminLoading(true);\n    const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at",{ascending:false});\n    setAdminLoading(false);\n    if (error) { setAuthMessage(error.message); return; }\n    setAdminOrders(data || []);\n  };\n  const updateAdminOrder = async (id:string, patch:Record<string,string>) => {\n    if (!supabase) return;\n    const { error } = await supabase.from("orders").update(patch).eq("id",id);\n    if (error) { setAuthMessage(error.message); return; }\n    setAdminOrders(old=>old.map(o=>o.id===id?{...o,...patch}:o));\n  };\n  const exportAdminCsv = () => {\n    const rows = [["Order ID","Date","Customer","Phone","Address","Items","Subtotal","Discount","Total","Payment","Status"],...filteredAdminOrders.map(o=>[o.id,o.created_at,o.customer_name,o.phone,JSON.stringify(o.delivery_address),(o.order_items||[]).map((i:any)=>i.product_name+" x "+i.quantity).join("; "),o.subtotal,o.discount,o.total,o.payment_status,o.status])];\n    const csv=rows.map(row=>row.map(v=>\'"\'+String(v??"").replace(/"/g,\'""\')+\'"\').join(",")).join("\\n");\n    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})); const a=document.createElement("a");a.href=url;a.download="barrel-tender-orders.csv";a.click();URL.revokeObjectURL(url);\n  };\n  const loadAddresses = async (uid: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.from("addresses").select("*").eq("user_id",uid).order("is_default",{ascending:false}).order("created_at",{ascending:false});
    if (error) { setAuthMessage(error.message); return; }
    const rows = (data || []) as Address[];
    setAddresses(rows);
    if (!selectedAddress && rows[0]) setSelectedAddress(rows[0].id);
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => {
      const current = data.session?.user ?? null;
      setUser(current);
      if (current) { setCustomerName(current.user_metadata?.full_name || ""); void loadAddresses(current.id); void loadRole(current.id); } else { setIsAdmin(false); setAdminPanel(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null;
      setUser(current);
      if (current) { setCustomerName(current.user_metadata?.full_name || ""); void loadAddresses(current.id); }
      else { setAddresses([]); setSelectedAddress(""); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const add = (event: Event) => {
      const name = (event as CustomEvent<{name:string}>).detail?.name;
      const c = cocktailsByName.get(name);
      if (!c) return;
      setCart(old => { const found=old.find(x=>x.name===c.name); return found ? old.map(x=>x.name===c.name?{...x,qty:x.qty+1}:x) : [...old,{name:c.name,price:c.price,image:c.image,qty:1}]; });
      setOpen(true); setCheckout(false); setOrderMessage("");
    };
    const show = () => { setOpen(true); setAccountPanel(false); };
    const showAccount = () => { setOpen(true); setCheckout(false); setAccountPanel(true); };
    window.addEventListener("barrel:add-to-cart",add);
    window.addEventListener("barrel:open-cart",show);
    window.addEventListener("barrel:open-account",showAccount);
    return () => { window.removeEventListener("barrel:add-to-cart",add); window.removeEventListener("barrel:open-cart",show); window.removeEventListener("barrel:open-account",showAccount); };
  }, []);
  useEffect(() => { window.localStorage.setItem("barrel-tender-cart",JSON.stringify(cart)); },[cart]);
  useEffect(() => {
    if (!open) return;
    const esc=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    const prev=document.body.style.overflow; document.body.style.overflow="hidden"; window.addEventListener("keydown",esc);
    return ()=>{document.body.style.overflow=prev;window.removeEventListener("keydown",esc);};
  },[open]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setAuthBusy(true); setAuthMessage("");
    const result = authMode === "signup"
      ? await supabase.auth.signUp({email:authEmail,password:authPassword,options:{data:{full_name:customerName}}})
      : await supabase.auth.signInWithPassword({email:authEmail,password:authPassword});
    setAuthBusy(false);
    if (result.error) setAuthMessage(result.error.message);
    else if (authMode==="signup" && !result.data.session) setAuthMessage("Check your email to confirm your account, then sign in.");
    else setAuthMessage("You're signed in.");
  };
  const sendOtp = async (e:React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setAuthBusy(true); setAuthMessage("");
    const result = await supabase.auth.signInWithOtp({phone:authPhone});
    setAuthBusy(false); setAuthMessage(result.error ? result.error.message : "OTP sent. Enter the code below.");
  };
  const verifyOtp = async (e:React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setAuthBusy(true); const result=await supabase.auth.verifyOtp({phone:authPhone,token:otp,type:"sms"}); setAuthBusy(false);
    setAuthMessage(result.error ? result.error.message : "Phone verified and signed in.");
  };
  const saveAddress = async (e:React.FormEvent) => {
    e.preventDefault(); if(!supabase||!user)return;
    const {data,error}=await supabase.from("addresses").insert({...addressForm,user_id:user.id,line2:addressForm.line2||null}).select("*").single();
    if(error){setAuthMessage(error.message);return;}
    const row=data as Address; setAddresses(old=>[row,...old]);setSelectedAddress(row.id);setAddingAddress(false);setAddressForm({label:"Home",recipient_name:customerName,phone:user.phone||"",line1:"",line2:"",city:"",state:"",postal_code:""});setAuthMessage("Address saved.");
  };
  const placeOrder = async () => {
    if(!supabase||!user)return;
    const address=addresses.find(a=>a.id===selectedAddress);
    if(!address){setOrderMessage("Please select or add a delivery address.");return;}
    setSavingOrder(true);setOrderMessage("");
    const deliveryAddress={recipient_name:address.recipient_name,phone:address.phone,line1:address.line1,line2:address.line2,city:address.city,state:address.state,postal_code:address.postal_code};
    const {data,error}=await supabase.from("orders").insert({user_id:user.id,customer_name:address.recipient_name,phone:address.phone,delivery_address:deliveryAddress,subtotal,discount,total}).select("id").single();
    if(error){setOrderMessage(error.message);setSavingOrder(false);return;}
    const orderId=data.id as string;
    const {error:itemError}=await supabase.from("order_items").insert(cart.map(x=>({order_id:orderId,product_name:x.name,unit_price:x.price,quantity:x.qty,line_total:x.price*x.qty})));
    if(itemError){setOrderMessage("Order was created, but its items could not be saved. Contact support with order ID "+orderId+".");setSavingOrder(false);return;}
    setOrderMessage("Order placed and saved! Order ID: "+orderId+". Payment is pending until our team verifies your UPI payment.");
    setCart([]);setSavingOrder(false);
  };

  return <>
    <button className="floating-cart" onClick={()=>setOpen(true)} aria-label={`Open shopping cart, ${itemCount} items`}>CART <b aria-live="polite">{itemCount}</b></button>
    {open && <div className="cart-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={checkout?"Checkout":"Shopping cart"}>
        <div className="cart-heading"><div><span>BARREL TENDER / YOUR ORDER</span><h2>{accountPanel ? "Your account" : checkout?"Checkout":"Your cart"}</h2></div><button onClick={()=>setOpen(false)} aria-label="Close cart">×</button></div>
        {adminPanel ? <section className="checkout-form">\n          <p className="cart-note">BARREL TENDER / PRIVATE ADMIN</p><h3>Order management</h3>\n          <div className="cart-total"><span>ORDERS</span><strong>{adminOrders.length}</strong></div><div className="cart-total"><span>CONFIRMED REVENUE</span><strong>{inr(adminRevenue)}</strong></div>\n          <input aria-label="Search orders" placeholder="Search customer, phone or order ID" value={adminSearch} onChange={e=>setAdminSearch(e.target.value)}/>\n          <div className="qty-control"><button onClick={refreshAdminOrders}>{adminLoading?"LOADING...":"REFRESH ORDERS"}</button><button onClick={exportAdminCsv}>EXPORT CSV</button><button onClick={()=>setAdminPanel(false)}>BACK TO ACCOUNT</button></div>\n          {filteredAdminOrders.map(o=><article key={o.id} className="checkout-summary" style={{border:"1px solid #ddd",padding:12,marginTop:12}}>\n            <strong>#{o.id.slice(0,8)} · {o.customer_name}</strong><p>{o.phone}</p><p>{o.delivery_address?.line1}, {o.delivery_address?.line2} {o.delivery_address?.city}, {o.delivery_address?.state} {o.delivery_address?.postal_code}</p>\n            {(o.order_items||[]).map((i:any)=><p key={i.id}>{i.product_name} × {i.quantity} <strong>{inr(i.line_total)}</strong></p>)}\n            <p>Subtotal {inr(o.subtotal)} · Discount {inr(o.discount)} · Total {inr(o.total)}</p>\n            <label>PAYMENT STATUS<select value={o.payment_status} onChange={e=>updateAdminOrder(o.id,{payment_status:e.target.value})}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="refunded">Refunded</option></select></label>\n            <label>ORDER STATUS<select value={o.status} onChange={e=>updateAdminOrder(o.id,{status:e.target.value})}>{["pending","confirmed","preparing","dispatched","delivered","cancelled"].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</select></label>\n            <small>{new Date(o.created_at).toLocaleString("en-IN")}</small></article>)}\n          {filteredAdminOrders.length===0&&<p className="cart-note">No matching orders.</p>}\n        </section> : accountPanel ? <>
          {user ? <><p className="cart-note">You are signed in as {user.email || user.phone}.</p>{isAdmin&&<button className="checkout-button" onClick={()=>{setAdminPanel(true);void refreshAdminOrders();}}>OPEN ADMIN DASHBOARD ↗</button>}<button className="checkout-button" onClick={()=>setAccountPanel(false)}>CONTINUE SHOPPING</button><button className="continue-button" onClick={()=>supabase?.auth.signOut()}>SIGN OUT</button></> : <>
            <p className="cart-note">Sign in or create your Barrel Tender account here, before checkout.</p>
            <div className="checkout-form">
              <div className="qty-control"><button onClick={()=>setAuthMode("login")}>EMAIL LOGIN</button><button onClick={()=>setAuthMode("signup")}>SIGN UP</button><button onClick={()=>setAuthMode("otp")}>MOBILE OTP</button></div>
              {authMode==="otp" ? <form onSubmit={otp?verifyOtp:sendOtp}><label>MOBILE NUMBER<input required type="tel" value={authPhone} onChange={e=>setAuthPhone(e.target.value)} placeholder="+91XXXXXXXXXX"/></label>{otp&&<label>OTP<input required value={otp} onChange={e=>setOtp(e.target.value)}/></label>}<button className="checkout-button" disabled={authBusy}>{otp?"VERIFY OTP":"SEND OTP"}</button></form> :
              <form onSubmit={signIn}>{authMode==="signup"&&<label>FULL NAME<input required value={customerName} onChange={e=>setCustomerName(e.target.value)}/></label>}<label>EMAIL<input required type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)}/></label><label>PASSWORD<input required type="password" minLength={6} value={authPassword} onChange={e=>setAuthPassword(e.target.value)}/></label><button className="checkout-button" disabled={authBusy}>{authBusy?"PLEASE WAIT":authMode==="signup"?"CREATE ACCOUNT":"SIGN IN"}</button></form>}
              {authMessage&&<p className="cart-note">{authMessage}</p>}
            </div>
          </>}
        </> : !checkout ? <>
          {cart.length===0 ? <div className="cart-empty"><p>Your cart is waiting for its first pour.</p><button onClick={()=>{setOpen(false);document.getElementById("cocktails")?.scrollIntoView({behavior:"smooth"});}}>EXPLORE THE COLLECTION ↗</button></div> :
          <>{cart.map(item=><div className="cart-item" key={item.name}><img src={item.image} alt=""/><div className="cart-item-info"><strong>{item.name}</strong><span>{inr(item.price)} each</span><div className="qty-control"><button onClick={()=>setCart(old=>old.map(x=>x.name===item.name?{...x,qty:x.qty-1}:x).filter(x=>x.qty>0))}>−</button><b>{item.qty}</b><button onClick={()=>setCart(old=>old.map(x=>x.name===item.name?{...x,qty:x.qty+1}:x))}>＋</button></div></div><strong>{inr(item.price*item.qty)}</strong></div>)}
          <div className="cart-total"><span>SUBTOTAL</span><strong>{inr(subtotal)}</strong></div><p className="cart-note">New Year BOGO: {freeQty} free jar(s) applied.</p>
          <div className="cart-total"><span>YOU PAY</span><strong>{inr(total)}</strong></div><p className="cart-note">Delivery charges, if applicable, will be confirmed by our team.</p>
          <button className="checkout-button" onClick={()=>{if(user)setCheckout(true);else setAccountPanel(true);}}>PROCEED TO CHECKOUT ↗</button><button className="continue-button" onClick={()=>setOpen(false)}>CONTINUE SHOPPING</button></>}
        </> : <>
          {!supabaseConfigured || !supabase ? <p className="cart-note">Account services are not configured yet. Please contact our team.</p> : !user ? <>
            <p className="cart-note">Sign in or create an account to save your order and delivery details.</p>
            <div className="checkout-form">
              <div className="qty-control"><button onClick={()=>setAuthMode("login")}>EMAIL LOGIN</button><button onClick={()=>setAuthMode("signup")}>SIGN UP</button><button onClick={()=>setAuthMode("otp")}>MOBILE OTP</button></div>
              {authMode==="otp" ? <form onSubmit={otp?verifyOtp:sendOtp}><label>MOBILE NUMBER<input required type="tel" value={authPhone} onChange={e=>setAuthPhone(e.target.value)} placeholder="+91XXXXXXXXXX"/></label>{otp&&<label>OTP<input required value={otp} onChange={e=>setOtp(e.target.value)} /></label>}<button className="checkout-button" disabled={authBusy}>{otp?"VERIFY OTP":"SEND OTP"}</button></form> :
              <form onSubmit={signIn}>{authMode==="signup"&&<label>FULL NAME<input required value={customerName} onChange={e=>setCustomerName(e.target.value)}/></label>}<label>EMAIL<input required type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)}/></label><label>PASSWORD<input required type="password" minLength={6} value={authPassword} onChange={e=>setAuthPassword(e.target.value)}/></label><button className="checkout-button" disabled={authBusy}>{authBusy?"PLEASE WAIT":authMode==="signup"?"CREATE ACCOUNT":"SIGN IN"}</button></form>}
              {authMessage&&<p className="cart-note">{authMessage}</p>}
            </div>
          </> : <>
            <p className="cart-note">Signed in as {user.email || user.phone}. <button onClick={()=>supabase?.auth.signOut()}>SIGN OUT</button></p>
            <div className="checkout-summary"><span>ORDER SUMMARY</span>{cart.map(x=><p key={x.name}>{x.name} × {x.qty}<strong>{inr(x.price*x.qty)}</strong></p>)}<div className="cart-total"><span>SUBTOTAL</span><strong>{inr(subtotal)}</strong></div><p className="cart-note">BOGO discount: −{inr(discount)}</p><div className="cart-total"><span>TOTAL PAYABLE</span><strong>{inr(total)}</strong></div></div>
            <div className="checkout-form"><label>DELIVERY ADDRESS<select value={selectedAddress} onChange={e=>setSelectedAddress(e.target.value)}><option value="">Select an address</option>{addresses.map(a=><option key={a.id} value={a.id}>{a.label}: {a.line1}, {a.city}</option>)}</select></label>
              {addresses.filter(a=>a.id===selectedAddress).map(a=><p className="cart-note" key={a.id}>{a.recipient_name}, {a.phone}<br/>{a.line1} {a.line2}, {a.city}, {a.state} {a.postal_code}</p>)}
              <button className="continue-button" onClick={()=>setAddingAddress(!addingAddress)}>{addingAddress?"CANCEL":"＋ ADD NEW ADDRESS"}</button>
              {addingAddress&&<form onSubmit={saveAddress}><label>ADDRESS LABEL<input required value={addressForm.label} onChange={e=>setAddressForm({...addressForm,label:e.target.value})}/></label>{(["recipient_name","phone","line1","line2","city","state","postal_code"] as const).map(k=><label key={k}>{({recipient_name:"RECIPIENT NAME",phone:"MOBILE NUMBER",line1:"ADDRESS LINE 1",line2:"ADDRESS LINE 2",city:"CITY",state:"STATE",postal_code:"PIN CODE"})[k]}<input required={k!=="line2"} value={addressForm[k]} onChange={e=>setAddressForm({...addressForm,[k]:e.target.value})}/></label>)}<button className="checkout-button">SAVE ADDRESS</button></form>}
              <div className="payment-qr-card"><h3>Scan to pay</h3><img className="payment-qr-image" src="/images/PaymentQR.jpeg" alt="Payment QR code"/><p>Pay <strong>{inr(total)}</strong> via UPI. Our team will verify payment manually.</p></div>
              <button className="checkout-button" disabled={savingOrder||!cart.length||!selectedAddress} onClick={placeOrder}>{savingOrder?"SAVING ORDER...":"PLACE ORDER ↗"}</button>
              {orderMessage&&<div className="order-saved"><strong>{orderMessage}</strong></div>}
              {authMessage&&<p className="cart-note">{authMessage}</p>}
            </div>
          </>}
          <button className="continue-button" onClick={()=>setCheckout(false)}>← BACK TO CART</button>
        </>}
      </aside>
    </div>}
  </>;
}
