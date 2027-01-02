export const cocktails = [
  {
    name: "Blush Theory",
    spirit: "Vodka",
    flavours: "Lychee | Rose | Cardamom",
    description: "A delicate, floral and refreshing pour with a soft, fragrant finish.",
    price: 2299,
    tone: "lychee-bloom",
    image: "/images/Blush%20Theory%202.png",
    number: "01",
  },
  {
    name: "Pink Voltage",
    spirit: "Vodka",
    flavours: "Pink Guava | Strawberry & Lime | Jalapeño",
    description: "A fruity, tangy and refreshing cocktail with a subtle spicy finish.",
    price: 2299,
    tone: "pink-voltage",
    image: "/images/Pink%20Voltage%202.png",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    spirit: "Vodka",
    flavours: "Mango | Passionfruit | Lychee | Ginger",
    description: "A tropical, juicy and aromatic cocktail with a refreshing ginger finish.",
    price: 2299,
    tone: "tropical-meltdown",
    image: "/images/Tropical%20Meltdown%202.png",
    number: "03",
  },
  {
    name: "Electric Dusk",
    spirit: "Gin",
    flavours: "Blue Curaçao | Tonic | Rosemary",
    description: "A crisp, aromatic and vibrant cocktail with a refreshing botanical finish.",
    price: 2299,
    tone: "golden-mirage",
    image: "/images/Electric%20Dusk%202.png",
    number: "04",
  },
] as const;

export type Cocktail = (typeof cocktails)[number];
