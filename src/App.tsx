import { useState } from "react";
import CartCheckout from "./CartCheckout";

const cocktails = [
  {
    name: "Blood Moon",
    subtitle: "The after-dark pour",
    spirit: "Vodka-based signature cocktail",
    price: "₹2,099",
    description: "A rich, fruity pour with a deep cherry character and a warm, spiced finish.",
    flavour: "Rich • Fruity • Warm spice",
    pairing: "Pairs with vodka",
    serve: "Serve chilled over ice. Garnish with an orange slice or a cherry.",
    tone: "blood",
    image: "/images/blood-moon.webp",
    number: "01",
  },
  {
    name: "Electric Dusk",
    subtitle: "The sunset spark",
    spirit: "Gin-based signature cocktail",
    price: "₹1,799",
    description: "A bright, citrus-forward pour made for a crisp, refreshing finish.",
    flavour: "Citrus-forward • Bright • Refreshing",
    pairing: "Pairs with gin",
    serve: "Serve chilled over ice. Finish with a fresh lemon or lime garnish.",
    tone: "electric",
    image: "/images/electric-dusk.webp",
    number: "02",
  },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="topline">CRAFTED COCKTAILS <span>✦</span> MADE FOR MEMORABLE GATHERINGS</div>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Barrel Tender home">
          <span className="wordmark-main">BARrel TENDER</span>
          <span className="wordmark-sub">CRAFTED MEMORIES</span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? "CLOSE" : "MENU"} <span>{menuOpen ? "×" : "+"}</span>
        </button>
        <nav className={menuOpen ? "navigation navigation-open" : "navigation"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#cocktails" onClick={closeMenu}>Our Cocktails</a>
          <button className="header-cart" onClick={() => window.dispatchEvent(new Event("barrel:open-cart"))}>Cart <span>🛒</span></button>
          <a href="#experience" onClick={closeMenu}>The Experience</a>
          <a href="#story" onClick={closeMenu}>About Us</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
          <a className="nav-button" href="#contact" onClick={closeMenu}>Enquire Now <span>↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <img className="hero-photo" src="/images/barrel-tender-hero.webp" alt="Blood Moon and Electric Dusk cocktails styled together for Barrel Tender" />
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="kicker"><span /> PREMIUM COCKTAIL EXPERIENCES</p>
            <h1>Crafted Cocktails<br />for Unforgettable<br /><em>Gatherings.</em></h1>
            <p className="hero-copy">Signature, barrel-served cocktails that bring<br className="desktop-break" /> energy, flavour and a premium bar experience<br className="desktop-break" /> to your celebrations.</p>
            <div className="hero-actions">
              <a className="gold-button" href="#cocktails">Explore Cocktails <span>→</span></a>
              <a className="hero-secondary" href="#contact">Plan Your Event</a>
            </div>
          </div>
        </section>

        <section className="benefits" aria-label="Barrel Tender highlights">
          <div><span className="benefit-icon">♧</span><strong>Signature Recipes</strong></div>
          <div><span className="benefit-icon">▤</span><strong>Premium Presentation</strong></div>
          <div><span className="benefit-icon">☷</span><strong>Customisable Experiences</strong></div>
          <div><span className="benefit-icon">♧</span><strong>Event-Ready Delivery</strong></div>
        </section>

        <section className="story section" id="story">
          <div className="section-label">01 / THE BARREL TENDER STORY</div>
          <div className="story-layout">
            <h2>Good evenings<br />deserve <em>great pours.</em></h2>
            <div className="story-copy">
              <p>We believe the best gatherings are never just about what is in the glass. They are about the people around it, the conversations that linger and the memories that follow.</p>
              <p>Barrel Tender brings a considered cocktail experience to your table, so you can spend less time hosting and more time being there.</p>
              <a className="underlink" href="#experience">Discover the experience <span>↗</span></a>
            </div>
          </div>
        </section>

        <section className="collection section" id="cocktails">
          <div className="collection-head">
            <div><div className="section-label">02 / THE SIGNATURE COLLECTION</div><h2>Two moods.<br/><em>One good night.</em></h2></div>
            <p>Meet the signature pours<br/>from Barrel Tender.</p>
          </div>
          <div className="cocktail-grid">
            {cocktails.map((drink) => (
              <article className={`cocktail-card ${drink.tone}`} key={drink.name}>
                <div className="cocktail-visual">
                  <img className="product-photo" src={drink.image} alt={drink.name + " dispenser"} />
                  <div className="product-photo-shade" />
                  <div className="visual-number">{drink.number}</div>
                  <div className="visual-caption">{drink.subtitle}</div>
                </div>
                <div className="cocktail-details">
                  <p className="spirit">{drink.spirit}</p>
                  <h3>{drink.name}</h3>
                  <p className="drink-description">{drink.description}</p>
                  <div className="drink-meta">
                    <p><span>FLAVOUR</span>{drink.flavour}</p>
                    <p><span>PAIRING</span>{drink.pairing}</p>
                    <p><span>SERVE</span>{drink.serve}</p>
                  </div>
                  <div className="card-bottom"><strong>{drink.price}</strong><button className="add-cart-button" onClick={() => window.dispatchEvent(new CustomEvent("barrel:add-to-cart", { detail: { name: drink.name, price: drink.name === "Blood Moon" ? 2099 : 1799, image: drink.image } }))}>ADD TO CART <span>＋</span></button></div>
                </div>
              </article>
            ))}
          </div>
          <p className="collection-note">Both signature mixes are non-alcoholic. Alcohol is not included. Enjoy as a zero-proof serve or add your preferred spirit separately.</p>
          <p className="collection-note">For availability and ordering, contact the Barrel Tender team.</p>
        </section>

        <section className="experience section" id="experience">
          <div className="experience-inner">
            <div className="section-label light-label">03 / THE BARREL TENDER EXPERIENCE</div>
            <h2>Be there for<br/><em>the good part.</em></h2>
            <p>A thoughtful pour. Your favourite people. A little more time to enjoy it all. That is the Barrel Tender feeling.</p>
            <a className="outline-button" href="#contact">Bring us to your gathering <span>↗</span></a>
          </div>
          <div className="experience-side-note">POUR / CONNECT / REMEMBER</div>
        </section>

        <section className="contact section" id="contact">
          <div className="section-label">04 / START A CONVERSATION</div>
          <div className="contact-layout">
            <div><h2>Let's make it<br/><em>a memorable one.</em></h2><p className="contact-intro">For orders, event enquiries, collaborations and all things cocktail, get in touch with our team. Message us directly on WhatsApp or follow along on Instagram.</p></div>
            <div className="contact-panel">
              <a className="contact-action whatsapp-action" href="https://wa.me/919482769987?text=Hi%20Barrel%20Tender!%20I%27d%20like%20to%20enquire%20about%20your%20cocktails." target="_blank" rel="noopener noreferrer"><span>WHATSAPP / QUICK ENQUIRY</span><strong>Chat with our team</strong><b>↗</b></a>
              <a className="contact-action instagram-action" href="https://www.instagram.com/barrel_tender?hvrq=MWNmbHNlMzF6ZzNpdA==" target="_blank" rel="noopener noreferrer"><span>INSTAGRAM / FOLLOW US</span><strong>@barrel_tender</strong><b>↗</b></a>
              <a href="mailto:Info@barreltender.com"><span>EMAIL</span><strong>Info@barreltender.com</strong><b>↗</b></a>
              <div className="contact-numbers"><span>CONTACT NUMBERS</span><strong>9482769987 / 8431572165</strong></div>
            </div>
          </div>
          <div className="social-follow">
            <div className="social-follow-copy"><span>FOLLOW THE POUR</span><strong>Find us on Instagram</strong><p>New pours, celebrations and a closer look at the Barrel Tender experience.</p></div>
            <a className="social-follow-link" href="https://www.instagram.com/barrel_tender?hvrq=MWNmbHNlMzF6ZzNpdA==" target="_blank" rel="noopener noreferrer" aria-label="Open Barrel Tender Instagram profile">@BARREL_TENDER <span>↗</span></a>
          </div>
        </section>
      </main>



      {/* Shopping cart and QR checkout */}
      <CartCheckout />

      <footer className="footer">
        <a className="wordmark footer-wordmark" href="#home"><span className="wordmark-main">BARrel TENDER</span><span className="wordmark-sub">CRAFTED MEMORIES</span></a>
        <span className="footer-copy">© {new Date().getFullYear()} BARREL TENDER. ALL RIGHTS RESERVED.</span>
        <a className="back-top" href="#home">BACK TO TOP ↑</a>
      </footer>
      <div className="legal-note">Please enjoy responsibly. Product availability and applicable local regulations may vary.</div>
    </>
  );
}
