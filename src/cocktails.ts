export const cocktails = [
  {
    name: "Blush Theory",
    spirit: "Vodka",
    flavours: "Lychee and rose.",
    description: "A delicate, floral and refreshing pour with a soft, fragrant finish.",
    price: 2299,
    tone: "lychee-bloom",
    image: "/images/Blush%20Theory%202.png",
    number: "01",
  },
  {
    name: "Pink Voltage",
    spirit: "Vodka",
    flavours: "Pink guava, strawberry, lime and jalapeño.",
    description: "A fruity, tangy and refreshing cocktail with a subtle spicy finish.",
    price: 2299,
    tone: "pink-voltage",
    image: "/images/Pink%20Voltage%202.png",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    spirit: "Vodka",
    flavours: "Mango, passionfruit, lychee and ginger.",
    description: "A tropical, juicy and aromatic cocktail with a refreshing ginger finish.",
    price: 2299,
    tone: "tropical-meltdown",
    image: "/images/Tropical%20Meltdown%202.png",
    number: "03",
  },
  {
    name: "Electric Dusk",
    spirit: "Gin",
    flavours: "Blue curaçao, tonic and rosemary.",
    description: "A crisp, aromatic and vibrant cocktail with a refreshing botanical finish.",
    price: 2299,
    tone: "golden-mirage",
    image: "/images/Electric%20Dusk%202.png",
    number: "04",
  },
] as const;

export type Cocktail = (typeof cocktails)[number];
