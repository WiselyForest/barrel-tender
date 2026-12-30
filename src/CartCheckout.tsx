import { useEffect, useMemo, useState } from "react";
import { cocktails, type Cocktail } from "./cocktails";

type Item = Pick<Cocktail, "name" | "price" | "image"> & { qty: number };
const cocktails: Cocktail[] = [
  { name: "Blush Theory", spirit: "Vodka", flavours: "Lychee and rose", description: "A floral and fruity blend with delicate lychee sweetness and rose.", price: 2299, tone: "blush", image: "/images/blood-moon.webp", number: "01" },
  { name: "Pink Voltage", spirit: "Vodka", flavours: "Pink guava, strawberry, lime and jalapeño", description: "A bold, fruity spark with a subtle spicy kick.", price: 2299, tone: "voltage", image: "/images/electric-dusk.webp", number: "02" },
  { name: "Tropical Meltdown", spirit: "Vodka", flavours: "Mango, passionfruit, lychee and ginger", description: "A lush tropical blend with a hint of ginger.", price: 2299, tone: "tropical", image: "/images/blood-moon.webp", number: "03" },
  { name: "Electric Dusk", spirit: "Gin", flavours: "Blue Curaçao, tonic and rosemary", description: "A vibrant citrusy blend with a touch of herbs.", price: 1799, tone: "electric", image: "/images/electric-dusk.webp", number: "04" },
];
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const cocktailsByName = new Map<string, Cocktail>(cocktails.map(cocktail => [cocktail.name, cocktail]));

function loadCart(): Item[] {
  try {
    const saved = window.localStorage.getItem("barrel-tender-cart");
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== "object" || entry === null) return [];
      const name = Reflect.get(entry, "name");
      const qty = Reflect.get(entry, "qty");
      if (typeof name !== "string" || typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) return [];
      const cocktail = cocktailsByName.get(name);
      return cocktail ? [{ name: cocktail.name, price: cocktail.price, image: cocktail.image, qty }] : [];
    });
  } catch {
    return [];
  }
}

export default function CartCheckout() {
  const [cart, setCart] = useState<Item[]>(loadCart);
  const [open, setOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" });
  const [submitted, setSubmitted] = useState(false);
  const total = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart]);

  useEffect(() => {
    const add = (event: Event) => {
      const detail = (event as CustomEvent<{ name: string }>).detail;
      const cocktail = cocktailsByName.get(detail.name);
      if (!cocktail) return;
      const item = { name: cocktail.name, price: cocktail.price, image: cocktail.image };
      setCart(old => {
        const found = old.find(x => x.name === item.name);
        return found ? old.map(x => x.name === item.name ? { ...x, qty: x.qty + 1 } : x) : [...old, { ...item, qty: 1 }];
      });
      setOpen(true); setCheckout(false); setSubmitted(false);
    };
    const show = () => setOpen(true);
    window.addEventListener("barrel:add-to-cart", add);
    window.addEventListener("barrel:open-cart", show);
    return () => { window.removeEventListener("barrel:add-to-cart", add); window.removeEventListener("barrel:open-cart", show); };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("barrel-tender-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const changeQty = (name: string, delta: number) => setCart(old => old.map(x => x.name === name ? { ...x, qty: x.qty + delta } : x).filter(x => x.qty > 0));
  const whatsappText = encodeURIComponent(
    `Hello Barrel Tender! I'd like to place an order.\nName: ${customer.name}\nPhone: ${customer.phone}\nDelivery address: ${customer.address}\n\n${cart.map(x => `${x.name} x ${x.qty} = ${inr(x.price * x.qty)}`).join("\n")}\nTotal: ${inr(total)}\nI will share my payment confirmation after paying via the QR code.`
  );

  return <>
    <button className="floating-cart" onClick={() => setOpen(true)} aria-label={`Open shopping cart, ${cart.reduce((n,x)=>n+x.qty,0)} items`}>CART <b aria-live="polite">{cart.reduce((n,x)=>n+x.qty,0)}</b></button>
    {open && <div className="cart-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={checkout ? "Checkout" : "Shopping cart"}>
        <div className="cart-heading"><div><span>BARREL TENDER / YOUR ORDER</span><h2>{checkout ? "Checkout" : "Your cart"}</h2></div><button onClick={() => setOpen(false)} aria-label="Close cart">×</button></div>
        {!checkout ? <>
          {cart.length === 0 ? <div className="cart-empty"><p>Your cart is waiting for its first pour.</p><button onClick={() => { setOpen(false); document.getElementById("cocktails")?.scrollIntoView({behavior:"smooth"}); }}>EXPLORE THE COLLECTION ↗</button></div> :
            <>{cart.map(item => <div className="cart-item" key={item.name}><img src={item.image} alt="" /><div className="cart-item-info"><strong>{item.name}</strong><span>{inr(item.price)} each</span><div className="qty-control"><button onClick={() => changeQty(item.name,-1)} aria-label={"Remove one "+item.name}>−</button><b>{item.qty}</b><button onClick={() => changeQty(item.name,1)} aria-label={"Add one "+item.name}>＋</button></div></div><strong>{inr(item.price*item.qty)}</strong></div>)}
            <div className="cart-total"><span>ORDER TOTAL</span><strong>{inr(total)}</strong></div>
            <p className="cart-note">Delivery charges, if applicable, will be confirmed by our team before order acceptance.</p>
            <button className="checkout-button" onClick={() => setCheckout(true)}>PROCEED TO PAYMENT <span>↗</span></button>
            <button className="continue-button" onClick={() => setOpen(false)}>CONTINUE SHOPPING</button></>}
        </> : <>
          <div className="checkout-summary"><span>ORDER SUMMARY</span>{cart.map(item=><p key={item.name}>{item.name} × {item.qty}<strong>{inr(item.qty*item.price)}</strong></p>)}<div className="cart-total"><span>TOTAL PAYABLE</span><strong>{inr(total)}</strong></div></div>
          <form className="checkout-form" onSubmit={e => { e.preventDefault(); setSubmitted(true); }}>
            <label>YOUR NAME<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="Full name"/></label>
            <label>MOBILE NUMBER<input required type="tel" inputMode="numeric" pattern="[0-9+() -]{10,15}" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="10-digit mobile number"/></label>
            <label>DELIVERY ADDRESS<textarea required value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder="House / street / area / city / PIN code" rows={3}/></label>
            <div className="payment-qr-card"><h3>Scan to pay</h3><img className="payment-qr-image" src="/images/PaymentQR.jpeg" alt="Payment QR code" /><p>Scan this QR code using your preferred UPI app and pay <strong>{inr(total)}</strong>.</p><small>Once payment is complete, send your order details and payment confirmation to our team.</small></div>
            <button className="checkout-button" type="submit">SAVE ORDER DETAILS <span>↗</span></button>
            {submitted && <div className="order-saved"><strong>Order details ready.</strong><p>Your order details are ready. Send them to our team on WhatsApp after completing payment.</p><a href={`https://wa.me/919482769987?text=${whatsappText}`} target="_blank" rel="noreferrer">SEND ORDER ON WHATSAPP ↗</a></div>}
          </form>
          <button className="continue-button" onClick={() => setCheckout(false)}>← BACK TO CART</button>
        </>}
      </aside>
    </div>}
  </>;
}
