export const cocktails = [
  {
    name: "Blush Theory",
    spirit: "Vodka",
    flavours: "Lychee and rose.",
    description: "A delicate, floral and refreshing pour with a soft, fragrant finish.",
    price: 2299,
    tone: "lychee-bloom",
    image: "/images/BARrel_TENDER_Blush_Theory_clean.png",
    number: "01",
  },
  {
    name: "Pink Voltage",
    spirit: "Vodka",
    flavours: "Pink guava, strawberry, lime and jalapeño.",
    description: "A fruity, tangy and refreshing cocktail with a subtle spicy finish.",
    price: 2299,
    tone: "pink-voltage",
    image: "/images/BARrel_TENDER_Pink_Voltage_clean.png",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    spirit: "Vodka",
    flavours: "Mango, passionfruit, lychee and ginger.",
    description: "A tropical, juicy and aromatic cocktail with a refreshing ginger finish.",
    price: 2299,
    tone: "tropical-meltdown",
    image: "/images/BARrel_TENDER_Tropical_Meltdown_clean.png",
    number: "03",
  },
  {
    name: "Electric Dusk",
    spirit: "Gin",
    flavours: "Blue curaçao, tonic and rosemary.",
    description: "A crisp, aromatic and vibrant cocktail with a refreshing botanical finish.",
    price: 2299,
    tone: "golden-mirage",
    image: "/images/BARrel_TENDER_Electric_Dusk_clean.png",
    number: "04",
  },
] as const;

export type Cocktail = (typeof cocktails)[number];
