export const CUISINES = [
  "moroccan",
  "italian",
  "japanese",
  "french",
  "mexican",
  "mediterranean",
] as const;

export type Cuisine = (typeof CUISINES)[number];
export type Difficulty = "easy" | "medium" | "hard";

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: Cuisine;
  difficulty: Difficulty;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  authorName: string;
  likesCount: number;
}

export const MOCK_RECIPES: readonly Recipe[] = [
  {
    id: "lamb-tagine",
    title: "Moroccan Lamb Tagine with Apricots",
    description:
      "Slow-simmered tender lamb with sweet dried apricots, toasted almonds, and warm cinnamon.",
    cuisine: "moroccan",
    difficulty: "medium",
    prepMinutes: 25,
    cookMinutes: 90,
    servings: 4,
    authorName: "Nadia Benali",
    likesCount: 42,
  },
  {
    id: "cacio-e-pepe",
    title: "Creamy Cacio e Pepe",
    description:
      "Silky Roman pasta tossed with aged Pecorino Romano and freshly cracked black pepper.",
    cuisine: "italian",
    difficulty: "easy",
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    authorName: "Marco Rossi",
    likesCount: 38,
  },
  {
    id: "miso-ramen",
    title: "Rich Miso Ramen Bowl",
    description:
      "Savory miso broth layered with springy noodles, sweet corn, scallions, and a soft-boiled egg.",
    cuisine: "japanese",
    difficulty: "hard",
    prepMinutes: 30,
    cookMinutes: 45,
    servings: 4,
    authorName: "Kenji Sato",
    likesCount: 64,
  },
  {
    id: "ratatouille",
    title: "Provençal Ratatouille",
    description:
      "Roasted zucchini, eggplant, bell peppers, and ripe tomatoes infused with garlic and thyme.",
    cuisine: "french",
    difficulty: "medium",
    prepMinutes: 25,
    cookMinutes: 40,
    servings: 4,
    authorName: "Claire Moreau",
    likesCount: 29,
  },
  {
    id: "chipotle-tacos",
    title: "Smoky Chipotle Bean Tacos",
    description:
      "Warm corn tortillas filled with spiced black beans, crisp cabbage slaw, and lime crema.",
    cuisine: "mexican",
    difficulty: "easy",
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 3,
    authorName: "Mateo Silva",
    likesCount: 51,
  },
  {
    id: "shakshuka",
    title: "Spiced Tomato Shakshuka",
    description:
      "Eggs gently poached in a bubbling skillet of cumin-scented tomatoes, peppers, and fresh herbs.",
    cuisine: "mediterranean",
    difficulty: "easy",
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 2,
    authorName: "Layla Haddad",
    likesCount: 47,
  },
];
