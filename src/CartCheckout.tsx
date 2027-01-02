import { useEffect, useMemo, useState } from "react";
import { cocktails, type Cocktail } from "./cocktails";
import { supabase, supabaseConfigured } from "./supabase";
import AdminDashboard from "./AdminDashboard";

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
  const [user, setUser] = useState<any>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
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
  const [profileRole, setProfileRole] = useState("customer");
  const [adminOpen, setAdminOpen] = useState(false);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const subtotal = useMemo(() => cart.reduce((s,x)=>s+x.price*x.qty,0),[cart]);
  const itemCount = useMemo(() => cart.reduce((s,x)=>s+x.qty,0),[cart]);
  const total = subtotal;

  const loadAddresses = async (uid: string) => {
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
      if (current) { void loadAddresses(current.id); void loadProfileAndOrders(current.id); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null;
      setUser(current);
      if (current) { void loadAddresses(current.id); void loadProfileAndOrders(current.id); }
      else { setAddresses([]); setSelectedAddress(""); setProfileRole("customer"); setCustomerOrders([]); setAdminOpen(false); }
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

  const loadProfileAndOrders = async (uid: string) => {
    if (!supabase) return;
    const [{data:profile},{data:orders}] = await Promise.all([
      supabase.from("profiles").select("role").eq("id",uid).maybeSingle(),
      supabase.from("orders").select("id,total,status,payment_status,created_at").eq("user_id",uid).order("created_at",{ascending:false}).limit(30)
    ]);
    setProfileRole(profile?.role || "customer"); setCustomerOrders(orders || []);
  };

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    setAuthBusy(true); setAuthMessage("");
    try {
      const result = await supabase.auth.signInWithOtp({
        email: authEmail.trim().toLowerCase(),
        options: { shouldCreateUser: true },
      });
      if (result.error) setAuthMessage(result.error.message);
      else { setOtpSent(true); setAuthMessage("We've sent a 6-digit sign-in code to your email. Check your inbox."); }
    } catch (error) {
      setAuthMessage(error instanceof Error && error.message === "Failed to fetch"
        ? "Cannot reach Supabase. Check the project URL, API key, and project status, then try again."
        : error instanceof Error ? error.message : "Unable to send the code. Please try again.");
    } finally { setAuthBusy(false); }
  };
  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase) return;
    if (!/^\d{6}$/.test(otp)) { setAuthMessage("Enter the complete 6-digit code from your email."); return; }
    setAuthBusy(true); setAuthMessage("");
    try {
      const result = await supabase.auth.verifyOtp({ email: authEmail.trim().toLowerCase(), token: otp, type: "email" });
      setAuthMessage(result.error ? result.error.message : "Email verified. You're signed in.");
      if (!result.error) {
        const signedInUser = result.data.user;
        if (signedInUser) {
          const fullName = authName.trim();
          const phone = authPhone.trim();
          const { error: profileError } = await supabase.from("profiles").upsert(
            { id: signedInUser.id, full_name: fullName, phone },
            { onConflict: "id" }
          );
          if (profileError) {
            setAuthMessage("Email verified, but your details could not be saved: " + profileError.message);
            setAuthBusy(false);
            return;
          }
          await supabase.auth.updateUser({ data: { full_name: fullName, phone } });
        }
        setOtp("");
        setOtpSent(false);
        if (cart.length > 0) { setAccountPanel(false); setCheckout(true); }
      }
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Unable to verify the code. Please try again.");
    } finally { setAuthBusy(false); }
  };
  const saveAddress = async (e:React.FormEvent) => {
    e.preventDefault(); if(!supabase||!user)return;
    const {data,error}=await supabase.from("addresses").insert({...addressForm,user_id:user.id,line2:addressForm.line2||null}).select("*").single();
    if(error){setAuthMessage(error.message);return;}
    const row=data as Address; setAddresses(old=>[row,...old]);setSelectedAddress(row.id);setAddingAddress(false);setAddressForm({label:"Home",recipient_name:addressForm.recipient_name,phone:addressForm.phone || user.phone || "",line1:"",line2:"",city:"",state:"",postal_code:""});setAuthMessage("Address saved.");
  };
  const placeOrder = async () => {
    if(!supabase||!user)return;
    const address=addresses.find(a=>a.id===selectedAddress);
    if(!address){setOrderMessage("Please select or add a delivery address.");return;}
    setSavingOrder(true);setOrderMessage("");
    const deliveryAddress={recipient_name:address.recipient_name,phone:address.phone,line1:address.line1,line2:address.line2,city:address.city,state:address.state,postal_code:address.postal_code};
    const {data,error}=await supabase.from("orders").insert({user_id:user.id,customer_name:address.recipient_name,phone:address.phone,delivery_address:deliveryAddress,subtotal,discount:0,total}).select("id").single();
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
        {adminOpen ? <AdminDashboard onClose={()=>setAdminOpen(false)} /> : accountPanel ? <>
          {user ? <>
            <p className="cart-note">You are signed in as {user.email || user.phone}.</p>
            {profileRole === "admin" && <button className="checkout-button" onClick={()=>setAdminOpen(true)}>OPEN PRIVATE ORDER DESK ↗</button>}
            <section className="customer-order-history"><div className="section-label">YOUR ORDER HISTORY</div>
              {customerOrders.length===0?<p className="cart-note">Your first BARrel TENDER order will appear here.</p>:customerOrders.map(o=><article className="customer-order-row" key={o.id}><div><strong>Order #{o.id.slice(0,8).toUpperCase()}</strong><small>{new Date(o.created_at).toLocaleDateString("en-IN")}</small></div><div><strong>{inr(o.total)}</strong><small>{o.status} · payment {o.payment_status}</small></div></article>)}
            </section>
            <div className="checkout-form">
              {addresses.length > 0 && <><label>SAVED DELIVERY ADDRESSES<select value={selectedAddress} onChange={e=>setSelectedAddress(e.target.value)}><option value="">Select an address</option>{addresses.map(a=><option key={a.id} value={a.id}>{a.label}: {a.line1}, {a.city}</option>)}</select></label>{addresses.filter(a=>a.id===selectedAddress).map(a=><p className="cart-note" key={a.id}>{a.recipient_name}, {a.phone}<br/>{a.line1} {a.line2}, {a.city}, {a.state} {a.postal_code}</p>)}</>}
              {addresses.length===0 && <p className="cart-note">Add your delivery address to complete your account setup.</p>}
              <button className="continue-button" onClick={()=>setAddingAddress(!addingAddress)}>{addingAddress?"CANCEL":addresses.length===0?"＋ ADD DELIVERY ADDRESS":"＋ ADD ANOTHER ADDRESS"}</button>
              {addingAddress && <form onSubmit={saveAddress}>
                <label>RECIPIENT NAME<input required value={addressForm.recipient_name} onChange={e=>setAddressForm({...addressForm,recipient_name:e.target.value})}/></label>
                <label>MOBILE NUMBER<input required type="tel" value={addressForm.phone} onChange={e=>setAddressForm({...addressForm,phone:e.target.value})}/></label>
                <label>ADDRESS LABEL<input required value={addressForm.label} onChange={e=>setAddressForm({...addressForm,label:e.target.value})}/></label>
                {(["line1","line2","city","state","postal_code"] as const).map(k=><label key={k}>{({line1:"ADDRESS LINE 1",line2:"ADDRESS LINE 2",city:"CITY",state:"STATE",postal_code:"PIN CODE"})[k]}<input required={k!=="line2"} value={addressForm[k]} onChange={e=>setAddressForm({...addressForm,[k]:e.target.value})}/></label>)}
                <button className="checkout-button">SAVE ADDRESS</button>
              </form>}
            </div>
            <button className="checkout-button" onClick={()=>{setAccountPanel(false);if(cart.length)setCheckout(true);}}>CONTINUE</button>
            <button className="continue-button" onClick={()=>supabase?.auth.signOut()}>SIGN OUT</button>
          </> : <>
            <p className="cart-note">Enter your email to receive a secure sign-in code. We'll ask for your delivery details after verification.</p>
            <div className="checkout-form">
              <div className="account-auth-tabs"><span className="active">EMAIL OTP SIGN IN</span></div>
              <form onSubmit={otpSent?verifyOtp:sendOtp}>
                {!otpSent && <>
                  <label>FULL NAME<input required type="text" autoComplete="name" value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Your full name"/></label>
                  <label>PHONE NUMBER<input required type="tel" autoComplete="tel" inputMode="tel" value={authPhone} onChange={e=>setAuthPhone(e.target.value)} placeholder="+91 98765 43210"/></label>
                </>}
                <label>EMAIL ADDRESS<input required type="email" autoComplete="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com" disabled={otpSent}/></label>
                {otpSent && <label>6-DIGIT EMAIL CODE<input required type="text" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="Enter 6-digit code"/></label>}
                <button className="checkout-button" disabled={authBusy}>{authBusy?"PLEASE WAIT":otpSent?"VERIFY & SIGN IN":"SEND EMAIL CODE"}</button>
                {otpSent && <button type="button" className="continue-button" onClick={()=>{setOtpSent(false);setOtp("");setAuthMessage("");}}>CHANGE EMAIL</button>}
              </form>
              {authMessage&&<p className="cart-note">{authMessage}</p>}
            </div>
          </>}
        </> : !checkout ? <>
          {cart.length===0 ? <div className="cart-empty"><p>Your cart is waiting for its first pour.</p><button onClick={()=>{setOpen(false);document.getElementById("cocktails")?.scrollIntoView({behavior:"smooth"});}}>EXPLORE THE COLLECTION ↗</button></div> :
          <>{cart.map(item=><div className="cart-item" key={item.name}><img src={item.image} alt=""/><div className="cart-item-info"><strong>{item.name}</strong><span>{inr(item.price)} each</span><div className="qty-control"><button onClick={()=>setCart(old=>old.map(x=>x.name===item.name?{...x,qty:x.qty-1}:x).filter(x=>x.qty>0))}>−</button><b>{item.qty}</b><button onClick={()=>setCart(old=>old.map(x=>x.name===item.name?{...x,qty:x.qty+1}:x))}>＋</button></div></div><strong>{inr(item.price*item.qty)}</strong></div>)}
          <div className="cart-total"><span>TOTAL</span><strong>{inr(total)}</strong></div><p className="cart-note">Delivery charges, if applicable, will be confirmed by our team.</p>
          <button className="checkout-button" onClick={()=>{if(user)setCheckout(true);else setAccountPanel(true);}}>PROCEED TO CHECKOUT ↗</button><button className="continue-button" onClick={()=>setOpen(false)}>CONTINUE SHOPPING</button></>}
        </> : <>
          {!supabaseConfigured || !supabase ? <p className="cart-note">Account services are not configured yet. Please contact our team.</p> : !user ? <>
            <p className="cart-note">Enter your email to receive a secure sign-in code. We'll collect your delivery details after verification.</p>
            <div className="checkout-form">
              <div className="account-auth-tabs"><span className="active">EMAIL OTP SIGN IN</span></div>
              <form onSubmit={otpSent?verifyOtp:sendOtp}>
                <label>EMAIL ADDRESS<input required type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com" disabled={otpSent}/></label>
                {otpSent && <label>6-DIGIT EMAIL CODE<input required type="text" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="Enter 6-digit code"/></label>}
                <button className="checkout-button" disabled={authBusy}>{authBusy?"PLEASE WAIT":otpSent?"VERIFY & SIGN IN":"SEND EMAIL CODE"}</button>
                {otpSent && <button type="button" className="continue-button" onClick={()=>{setOtpSent(false);setOtp("");setAuthMessage("");}}>CHANGE EMAIL</button>}
              </form>
              {authMessage&&<p className="cart-note">{authMessage}</p>}
            </div>
          </> : <>
            <p className="cart-note">Signed in as {user.email || user.phone}. <button onClick={()=>supabase?.auth.signOut()}>SIGN OUT</button></p>
            <div className="checkout-summary"><span>ORDER SUMMARY</span>{cart.map(x=><p key={x.name}>{x.name} × {x.qty}<strong>{inr(x.price*x.qty)}</strong></p>)}<div className="cart-total"><span>TOTAL PAYABLE</span><strong>{inr(total)}</strong></div></div>
            <div className="checkout-form">
              {addresses.length>0 && <><label>DELIVERY ADDRESS<select value={selectedAddress} onChange={e=>setSelectedAddress(e.target.value)}><option value="">Select an address</option>{addresses.map(a=><option key={a.id} value={a.id}>{a.label}: {a.line1}, {a.city}</option>)}</select></label>
              {addresses.filter(a=>a.id===selectedAddress).map(a=><p className="cart-note" key={a.id}>{a.recipient_name}, {a.phone}<br/>{a.line1} {a.line2}, {a.city}, {a.state} {a.postal_code}</p>)}</>}
              {addresses.length===0 && <p className="cart-note">Add your delivery details below. Your address will be saved securely for future orders.</p>}
              {addresses.length>0 && <button className="continue-button" onClick={()=>setAddingAddress(!addingAddress)}>{addingAddress?"CANCEL":"＋ ADD NEW ADDRESS"}</button>}
              {(addresses.length===0 || addingAddress) && <form className="delivery-address-form" onSubmit={saveAddress}>
                <div className="section-label">DELIVERY DETAILS</div>
                <label>RECIPIENT NAME<input required autoComplete="name" value={addressForm.recipient_name || user?.user_metadata?.full_name || ""} onChange={e=>setAddressForm({...addressForm,recipient_name:e.target.value})}/></label>
                <label>MOBILE NUMBER<input required type="tel" autoComplete="tel" value={addressForm.phone || user?.user_metadata?.phone || ""} onChange={e=>setAddressForm({...addressForm,phone:e.target.value})}/></label>
                <label>ADDRESS LABEL<input required value={addressForm.label} onChange={e=>setAddressForm({...addressForm,label:e.target.value})}/></label>
                {(["line1","line2","city","state","postal_code"] as const).map(k=><label key={k}>{({line1:"ADDRESS LINE 1",line2:"ADDRESS LINE 2",city:"CITY",state:"STATE",postal_code:"PIN CODE"})[k]}<input required={k!=="line2"} autoComplete={k==="line1"?"address-line1":k==="city"?"address-level2":k==="state"?"address-level1":k==="postal_code"?"postal-code":undefined} value={addressForm[k]} onChange={e=>setAddressForm({...addressForm,[k]:e.target.value})}/></label>)}
                <button className="checkout-button">SAVE DELIVERY ADDRESS</button>
              </form>}
              {selectedAddress && addresses.some(a=>a.id===selectedAddress) && <div className="payment-qr-card"><h3>Scan to pay</h3><img className="payment-qr-image" src="/images/PaymentQR.jpeg" alt="Payment QR code"/><p>Pay <strong>{inr(total)}</strong> via UPI. Our team will verify payment manually.</p></div>}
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
