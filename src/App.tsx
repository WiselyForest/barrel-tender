import { useState } from "react";
import CartCheckout from "./CartCheckout";

const cocktails = [
  {
    name: "Blush Theory",
    subtitle: "A softer kind of sparkle",
    spirit: "Vodka pairing",
    price: 2299,
    description: "A floral and fruity blend with the delicate sweetness of lychee and a hint of rose.",
    flavours: "Lychee • Rose",
    pairing: "Pairs with vodka",
    serve: "Serve chilled over ice. Garnish with a rose petal or fresh lychee.",
    tone: "blush",
    image: "/images/blood-moon.webp",
    number: "01",
  },
  {
    name: "Pink Voltage",
    subtitle: "A bright little spark",
    spirit: "Vodka pairing",
    price: 2299,
    description: "A bold, fruity spark with pink guava, ripe strawberry, lime and a subtle spicy kick.",
    flavours: "Pink Guava • Strawberry • Lime • Jalapeño",
    pairing: "Pairs with vodka",
    serve: "Serve chilled over ice. Garnish with lime or fresh strawberry.",
    tone: "voltage",
    image: "/images/electric-dusk.webp",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    subtitle: "A little sunshine, poured",
    spirit: "Vodka pairing",
    price: 2299,
    description: "A lush tropical mix of mango, passionfruit and lychee, lifted with a hint of ginger.",
    flavours: "Mango • Passionfruit • Lychee • Ginger",
    pairing: "Pairs with vodka",
    serve: "Serve chilled over ice. Garnish with mango or citrus.",
    tone: "tropical",
    image: "/images/blood-moon.webp",
    number: "03",
  },
  {
    name: "Electric Dusk",
    subtitle: "The sunset spark",
    spirit: "Gin pairing",
    price: 1799,
    description: "A strikingly vibrant blend with citrusy notes, a touch of herbs and a shimmering finish.",
    flavours: "Blue Curaçao • Tonic • Rosemary",
    pairing: "Pairs with gin",
    serve: "Serve chilled over ice. Finish with a fresh lemon or lime garnish and rosemary.",
    tone: "electric",
    image: "/images/electric-dusk.webp",
    number: "04",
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
          <span className="wordmark-sub">CRAFTED FOR MEMORIES</span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>
          {menuOpen ? "CLOSE" : "MENU"} <span>{menuOpen ? "×" : "+"}</span>
        </button>
        <nav className={menuOpen ? "navigation navigation-open" : "navigation"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#cocktails" onClick={closeMenu}>The Collection</a>
          <button className="header-cart" onClick={() => window.dispatchEvent(new Event("barrel:open-cart"))}>Cart <span>🛒</span></button>
          <a href="#experience" onClick={closeMenu}>The Experience</a>
          <a href="#story" onClick={closeMenu}>Our Story</a>
          <a href="#faqs" onClick={closeMenu}>FAQs</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
          <a className="nav-button" href="#contact" onClick={closeMenu}>Order Now <span>↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster="/images/barrel-tender-hero.webp" aria-label="An atmospheric evening of cocktails and connection">
            <source src="/videos/barrel-tender-hero.mp4" type="video/mp4" />
          </video>
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="kicker"><span /> THE NEW YEAR COLLECTION <span className="kicker-star">✦</span> READY-TO-MIX COCKTAIL JARS</p>
            <h1>Make room for<br />the moments<br /><em>worth remembering.</em></h1>
            <p className="hero-copy">Bring a little occasion to the table. Discover four signature blends made for unhurried evenings, full glasses and the people who make every gathering feel like something special.</p>
            <div className="hero-actions">
              <a className="gold-button" href="#cocktails">Explore the collection <span>→</span></a>
              <a className="hero-secondary" href="#contact">Order / Enquire <span>↗</span></a>
            </div>
            <span className="hero-caption">POUR SLOWLY. STAY A LITTLE LONGER.</span>
          </div>
          <div className="hero-scroll-cue"><span /> SCROLL TO DISCOVER</div>
        </section>

        <section className="benefits" aria-label="Collection highlights">
          <div><span className="benefit-icon">✧</span><strong>Makes ~12–15 drinks</strong><small>Made for sharing</small></div>
          <div><span className="benefit-icon">◇</span><strong>Cocktail or mocktail</strong><small>Your pour, your choice</small></div>
          <div><span className="benefit-icon">❧</span><strong>Premium ingredients</strong><small>Easy to serve</small></div>
          <div><span className="benefit-icon">✳</span><strong>Parties & gifting</strong><small>A reason to gather</small></div>
        </section>

        <section className="story section" id="story">
          <div className="section-label">01 / THE BARREL TENDER STORY</div>
          <div className="story-layout">
            <h2>Not just a drink.<br /><em>A reason to gather.</em></h2>
            <div className="story-copy">
              <p>Every memorable evening has its own little rhythm. Someone arrives a little late. Someone puts on the song everyone knows. A conversation starts at one end of the room and somehow travels around it. The best moments are rarely planned, but they deserve a thoughtful beginning.</p>
              <p>That is where Barrel Tender comes in. We set out to make the cocktail part of hosting feel as considered as the rest of the occasion: distinctive signature blends, presented in a barrel-inspired dispenser that invites people to gather, pour a glass and make themselves at home.</p>
              <p>We believe a host should get to enjoy the evening they brought everyone together for. Less time mixing and measuring. More time catching up, sharing a laugh and being part of the memories taking shape around them.</p>
              <p>From the first pour to the last story of the night, Barrel Tender is made for the moments that bring people closer. Because a good gathering is never only about what is served. It is about how it makes people feel.</p>
              <a className="underlink" href="#experience">Discover the experience <span>↗</span></a>
            </div>
          </div>
          <div className="story-signoff">BARrel TENDER <span>·</span> CRAFTED FOR THE MOMENTS THAT MATTER</div>
        </section>

        <section className="collection section" id="cocktails">
          <div className="collection-head">
            <div><div className="section-label">02 / THE NEW YEAR COLLECTION</div><h2>Four signatures.<br/><em>Find your pour.</em></h2></div>
            <p>Four moods for the<br/>moments worth keeping.</p>
          </div>
          <div className="cocktail-grid">
            {cocktails.map((drink) => (
              <article className={`cocktail-card ${drink.tone}`} key={drink.name}>
                <div className="cocktail-visual">
                  <img className="product-photo" src={drink.image} alt={`${drink.name} cocktail jar pairing`} loading="lazy" decoding="async" />
                  <div className="product-photo-shade" />
                  <div className="visual-number">{drink.number}</div>
                  <div className="visual-caption">{drink.subtitle}</div>
                </div>
                <div className="cocktail-details">
                  <p className="spirit">{drink.spirit}</p>
                  <h3>{drink.name}</h3>
                  <p className="drink-description">{drink.description}</p>
                  <div className="drink-meta">
                    <p><span>FLAVOUR NOTES</span>{drink.flavours}</p>
                    <p><span>PAIRING</span>{drink.pairing}</p>
                    <p><span>SERVE</span>{drink.serve}</p>
                  </div>
                  <div className="card-bottom"><strong>₹{drink.price.toLocaleString("en-IN")}</strong><button className="add-cart-button" onClick={() => window.dispatchEvent(new CustomEvent("barrel:add-to-cart", { detail: { name: drink.name } }))}>ADD TO CART <span>＋</span></button></div>
                </div>
              </article>
            ))}
          </div>
          <p className="collection-note">Specified spirits are recommended pairings only. Alcohol is not included. Add your preferred alcohol separately, or enjoy as a mocktail.</p>
          <p className="collection-note">Each jar makes approximately 12–15 drinks. Contact our team for availability and ordering.</p>
        </section>

        <section className="ritual section" aria-labelledby="ritual-title">
          <div className="section-label">03 / THE ART OF THE EVENING</div>
          <div className="ritual-heading">
            <h2 id="ritual-title">A good evening<br/><em>starts with a pour.</em></h2>
            <p>Bring your favourite people together. Open the evening with an easy serve and leave room for the stories that make it yours.</p>
          </div>
          <div className="ritual-steps">
            <article><span>01</span><h3>Gather</h3><p>Bring your favourite people a little closer.</p></article>
            <article><span>02</span><h3>Pour</h3><p>Let the first pour mark the start of something good.</p></article>
            <article><span>03</span><h3>Remember</h3><p>Stay for the stories that make the evening yours.</p></article>
          </div>
        </section>

        <section className="faq section" id="faqs">
          <div className="section-label">04 / A FEW THINGS TO KNOW</div>
          <div className="faq-heading">
            <div><h2>Good to <em>know.</em></h2><p>A few answers before your first pour.</p></div>
            <span className="faq-side-note">THE DETAILS, MADE SIMPLE</span>
          </div>
          <div className="faq-list">
            <details className="faq-item"><summary>What is Barrel Tender?</summary><p>Barrel Tender brings a ready-to-mix cocktail jar experience to your gatherings, with signature blends served from a dispenser designed to make hosting feel effortless.</p></details>
            <details className="faq-item"><summary>What comes in a jar?</summary><p>Each jar contains a non-alcoholic cocktail mixer. Specified spirits are recommended pairings only and are not included. You may choose your preferred alcohol or serve the mix as a mocktail.</p></details>
            <details className="faq-item"><summary>How many drinks does one jar make?</summary><p>One jar makes approximately 12–15 drinks, depending on serving size and how you prepare each drink.</p></details>
            <details className="faq-item"><summary>What are the four flavours?</summary><p>Blush Theory (Vodka | Lychee | Rose); Pink Voltage (Vodka | Pink Guava | Strawberry & Lime | Jalapeño); Tropical Meltdown (Vodka | Mango & Passionfruit | Lychee | Ginger); and Electric Dusk (Gin | Blue Curaçao | Tonic | Rosemary).</p></details>
            <details className="faq-item"><summary>Do I have to use the recommended alcohol?</summary><p>No. The specified spirit is only a recommendation. You may choose your preferred alcohol, or enjoy the cocktail mixer as a mocktail.</p></details>
            <details className="faq-item"><summary>How should I serve the cocktails?</summary><p>Serve chilled over ice. Use the flavour notes on the collection cards as a garnish guide, and adjust the spirit and serve to your taste.</p></details>
            <details className="faq-item"><summary>How much does the collection cost?</summary><p>The reference collection lists an MRP of ₹2,299. The New Year promotion shown in the artwork is Buy 1 Get 1 Free. Please contact our team to confirm current offer terms, stock and delivery details before ordering.</p></details>
            <details className="faq-item"><summary>How can I order or enquire for an event?</summary><p>Contact our team on WhatsApp or Instagram using the details below. We can help with product availability, orders and event enquiries.</p></details>
            <details className="faq-item"><summary>How should I store the jar?</summary><p>Please follow the storage and use instructions printed on the product packaging. For product-specific questions, contact our team before serving.</p></details>
          </div>
          <div className="faq-contact">Still have a question? <a href="#contact">Talk to our team ↗</a></div>
        </section>

        <section className="experience section" id="experience">
          <div className="experience-inner">
            <div className="section-label light-label">05 / THE BARREL TENDER EXPERIENCE</div>
            <h2>Be there for<br/><em>the good part.</em></h2>
            <p>A thoughtful pour. Your favourite people. A little more time to enjoy it all. That is the Barrel Tender feeling.</p>
            <a className="outline-button" href="#contact">Bring us to your gathering <span>↗</span></a>
          </div>
          <div className="experience-side-note">POUR / CONNECT / REMEMBER</div>
        </section>

        <section className="contact section" id="contact">
          <div className="section-label">06 / START A CONVERSATION</div>
          <div className="contact-layout">
            <div><h2>Let's make it<br/><em>a memorable one.</em></h2><p className="contact-intro">For orders, event enquiries, collaborations and all things cocktail, get in touch with our team. Message us directly on WhatsApp or follow along on Instagram.</p></div>
            <div className="contact-panel">
              <a className="contact-action whatsapp-action" href="https://wa.me/919482769987?text=Hi%20Barrel%20Tender!%20I%27d%20like%20to%20enquire%20about%20your%20cocktail%20jars." target="_blank" rel="noopener noreferrer"><span>WHATSAPP / QUICK ENQUIRY</span><strong>Chat with our team</strong><b>↗</b></a>
              <div className="contact-numbers"><span>CALL / WHATSAPP</span><strong>9482769987&nbsp; / &nbsp;8431572165</strong></div>
              <a className="contact-action instagram-action" href="https://www.instagram.com/barrel_tender/" target="_blank" rel="noopener noreferrer"><span>INSTAGRAM / FOLLOW US</span><strong>@barrel_tender</strong><b>↗</b></a>
              <a href="mailto:info.barreltender@gmail.com"><span>EMAIL</span><strong>info.barreltender@gmail.com</strong><b>↗</b></a>
            </div>
          </div>
          <div className="social-follow">
            <div className="social-follow-copy"><span>FOLLOW THE POUR</span><strong>Find us on Instagram</strong><p>New pours, celebrations and a closer look at the Barrel Tender experience.</p></div>
            <a className="social-follow-link" href="https://www.instagram.com/barrel_tender/" target="_blank" rel="noopener noreferrer" aria-label="Open Barrel Tender Instagram profile">@BARREL_TENDER <span>↗</span></a>
          </div>
        </section>
      </main>

      <CartCheckout />

      <footer className="footer">
        <a className="wordmark footer-wordmark" href="#home"><span className="wordmark-main">BARrel TENDER</span><span className="wordmark-sub">CRAFTED FOR MEMORIES</span></a>
        <span className="footer-copy">© {new Date().getFullYear()} BARREL TENDER. ALL RIGHTS RESERVED.</span>
        <a className="back-top" href="#home">BACK TO TOP ↑</a>
      </footer>
      <div className="legal-note">Alcohol is injurious to health. Please consume responsibly. Don’t drink and drive.</div>
    </>
  );
}
