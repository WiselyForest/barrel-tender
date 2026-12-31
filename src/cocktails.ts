export const cocktails = [
  {
    name: "Blush Theory",
    spirit: "Vodka",
    flavours: "Lychee and rose.",
    description: "A delicate, floral and refreshing pour with a soft, fragrant finish.",
    price: 2299,
    tone: "lychee-bloom",
    image: "/images/cocktails/lychee-bloom-2.svg",
    number: "01",
  },
  {
    name: "Pink Voltage",
    spirit: "Vodka",
    flavours: "Pink guava, strawberry, lime and jalapeño.",
    description: "A fruity, tangy and refreshing cocktail with a subtle spicy finish.",
    price: 2299,
    tone: "pink-voltage",
    image: "/images/cocktails/pink-voltage-2.svg",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    spirit: "Vodka",
    flavours: "Mango, passionfruit, lychee and ginger.",
    description: "A tropical, juicy and aromatic cocktail with a refreshing ginger finish.",
    price: 2299,
    tone: "tropical-meltdown",
    image: "/images/cocktails/tropical-meltdown-2.svg",
    number: "03",
  },
  {
    name: "Electric Dusk",
    spirit: "Gin",
    flavours: "Blue curaçao, tonic and rosemary.",
    description: "A crisp, aromatic and vibrant cocktail with a refreshing botanical finish.",
    price: 1799,
    tone: "golden-mirage",
    image: "/images/cocktails/golden-mirage-2.svg",
    number: "04",
  },
] as const;

export type Cocktail = (typeof cocktails)[number];
