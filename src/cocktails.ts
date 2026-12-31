export const cocktails = [
  {
    name: "Blush Theory",
    spirit: "Vodka",
    flavours: "Lychee and Rose",
    description: "A floral and fruity blend with the delicate sweetness of lychee and a hint of rose.",
    price: 2299,
    tone: "blush",
    image: "/images/BARrel_TENDER_Blush_Theory_clean.png",
    number: "01",
  },
  {
    name: "Pink Voltage",
    spirit: "Vodka",
    flavours: "Pink Guava, Strawberry, Lime and Jalapeño",
    description: "A bold, fruity spark with pink guava, ripe strawberry, lime and a subtle spicy kick.",
    price: 2299,
    tone: "voltage",
    image: "/images/BARrel_TENDER_Pink_Voltage_clean.png",
    number: "02",
  },
  {
    name: "Tropical Meltdown",
    spirit: "Vodka",
    flavours: "Mango, Passionfruit, Lychee and Ginger",
    description: "A lush tropical mix of mango, passionfruit and lychee, lifted with a hint of ginger.",
    price: 2299,
    tone: "tropical",
    image: "/images/BARrel_TENDER_Tropical_Meltdown_clean.png",
    number: "03",
  },
  {
    name: "Electric Dusk",
    spirit: "Gin",
    flavours: "Blue Curaçao, Tonic and Rosemary",
    description: "A strikingly vibrant blend with citrusy notes, a touch of herbs and a shimmering finish.",
    price: 1799,
    tone: "electric",
    image: "/images/BARrel_TENDER_Electric_Dusk_clean.png",
    number: "04",
  },
] as const;

export type Cocktail = (typeof cocktails)[number];
