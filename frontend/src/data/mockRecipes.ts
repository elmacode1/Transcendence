import type { TFunction } from "i18next";

export const CUISINES = [
  "moroccan",
  "italian",
  "japanese",
  "french",
  "mexican",
  "mediterranean",
] as const;

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export type Cuisine = (typeof CUISINES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DEFAULT_CUISINE_IMAGES: Record<Cuisine, string> = {
  moroccan: "/images/lamb-tagine.jpg",
  italian: "/images/cacio-e-pepe.jpg",
  japanese: "/images/miso-ramen.jpg",
  french: "/images/ratatouille.jpg",
  mexican: "/images/chipotle-tacos.jpg",
  mediterranean: "/images/shakshuka.jpg",
};

export const COMMENT_JUST_NOW_TOKEN = "__just_now__";

export interface RecipeComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface Recipe {
  id: string;
  authorId: string;
  translationKey?: string;
  title: string;
  description: string;
  imageUrl: string;
  cuisine: Cuisine;
  difficulty: Difficulty;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  authorName: string;
  likesCount: number;
  ingredients: readonly string[];
  steps: readonly string[];
  initialComments: readonly RecipeComment[];
}

export interface ResolvedRecipeContent {
  title: string;
  description: string;
  ingredients: readonly string[];
  steps: readonly string[];
  comments: readonly RecipeComment[];
}

function parseStringList(value: unknown, fallback: readonly string[]): readonly string[] {
  if (Array.isArray(value) && value.every((item): item is string => typeof item === "string")) {
    return value;
  }
  return fallback;
}

export function resolveRecipeContent(recipe: Recipe, t: TFunction): ResolvedRecipeContent {
  const key = recipe.translationKey;
  if (!key) {
    return {
      title: recipe.title,
      description: recipe.description,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      comments: recipe.initialComments.map((comment) => ({
        ...comment,
        createdAt:
          comment.createdAt === COMMENT_JUST_NOW_TOKEN
            ? t("recipe.commentJustNow")
            : comment.createdAt,
      })),
    };
  }

  return {
    title: t(`recipes.${key}.title`, { defaultValue: recipe.title }),
    description: t(`recipes.${key}.description`, { defaultValue: recipe.description }),
    ingredients: parseStringList(
      t(`recipes.${key}.ingredients`, { returnObjects: true }),
      recipe.ingredients,
    ),
    steps: parseStringList(t(`recipes.${key}.steps`, { returnObjects: true }), recipe.steps),
    comments: recipe.initialComments.map((comment) => ({
      id: comment.id,
      authorName: comment.authorName,
      body: t(`recipes.${key}.comments.${comment.id}.body`, { defaultValue: comment.body }),
      createdAt:
        comment.createdAt === COMMENT_JUST_NOW_TOKEN
          ? t("recipe.commentJustNow")
          : t(`recipes.${key}.comments.${comment.id}.createdAt`, {
              defaultValue: comment.createdAt,
            }),
    })),
  };
}

export const MOCK_RECIPES: readonly Recipe[] = [
  {
    id: "lamb-tagine",
    authorId: "seed_nadia",
    translationKey: "lamb-tagine",
    title: "Moroccan Lamb Tagine with Apricots",
    description:
      "Slow-simmered tender lamb with sweet dried apricots, toasted almonds, and warm cinnamon.",
    imageUrl: "/images/lamb-tagine.jpg",
    cuisine: "moroccan",
    difficulty: "medium",
    prepMinutes: 25,
    cookMinutes: 90,
    servings: 4,
    authorName: "Nadia Benali",
    likesCount: 42,
    ingredients: [
      "800 g lamb shoulder, cut into bite-sized chunks",
      "150 g dried apricots, halved",
      "2 yellow onions, thinly sliced",
      "1 tsp ground cinnamon, 1 tsp ground ginger, and a pinch of saffron",
      "50 g blanched almonds, toasted until golden",
    ],
    steps: [
      "Sear the lamb chunks in olive oil over medium-high heat until deeply browned on all sides.",
      "Fold in the sliced onions, garlic, cinnamon, ginger, and saffron, stirring until fragrant.",
      "Pour in warm stock to barely cover, lower the heat, cover tightly, and simmer gently for 70 minutes.",
      "Stir in the apricots for the final 20 minutes, then finish with toasted almonds and fresh cilantro.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Youssef El Amrani",
        body: "Adding a spoonful of orange blossom honey at the end gives the glaze an unforgettable shine.",
        createdAt: "2 hours ago",
      },
      {
        id: "c2",
        authorName: "Sophie Laurent",
        body: "Made this in a heavy Dutch oven since I don't own a clay tagine—the lamb melted right off the fork.",
        createdAt: "Yesterday",
      },
    ],
  },
  {
    id: "cacio-e-pepe",
    authorId: "seed_marco",
    translationKey: "cacio-e-pepe",
    title: "Creamy Cacio e Pepe",
    description:
      "Silky Roman pasta tossed with aged Pecorino Romano and freshly cracked black pepper.",
    imageUrl: "/images/cacio-e-pepe.jpg",
    cuisine: "italian",
    difficulty: "easy",
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    authorName: "Marco Rossi",
    likesCount: 38,
    ingredients: [
      "220 g tonnarelli or bronze-die spaghetti",
      "100 g aged Pecorino Romano, finely grated",
      "2 tsp whole black peppercorns, coarsely cracked",
      "1 tbsp unsalted butter or extra-virgin olive oil",
      "150 ml starchy pasta cooking water, reserved",
    ],
    steps: [
      "Boil the pasta in lightly salted water until just shy of al dente, reserving a mug of starchy water.",
      "Toast the cracked black pepper in a wide dry skillet for 45 seconds until warm and aromatic.",
      "Whisk the grated Pecorino with a splash of warm pasta water in a bowl to form a smooth paste.",
      "Transfer the pasta to the skillet off the heat, toss with the cheese paste and splashes of water until glossy.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Elena Conti",
        body: "Taking the pan completely off the flame before mixing in the Pecorino paste prevented any clumping!",
        createdAt: "5 hours ago",
      },
      {
        id: "c2",
        authorName: "Liam Patel",
        body: "Freshly toasted Tellicherry peppercorns make a night-and-day difference here.",
        createdAt: "2 days ago",
      },
    ],
  },
  {
    id: "miso-ramen",
    authorId: "seed_kenji",
    translationKey: "miso-ramen",
    title: "Rich Miso Ramen Bowl",
    description:
      "Savory miso broth layered with springy noodles, sweet corn, scallions, and a soft-boiled egg.",
    imageUrl: "/images/miso-ramen.jpg",
    cuisine: "japanese",
    difficulty: "hard",
    prepMinutes: 30,
    cookMinutes: 45,
    servings: 4,
    authorName: "Kenji Sato",
    likesCount: 64,
    ingredients: [
      "4 portions fresh ramen noodles",
      "4 tbsp red and white miso paste, blended",
      "1.2 L rich chicken or kombu-shiitake broth",
      "2 tbsp toasted sesame paste and minced ginger-garlic aromatics",
      "4 jammy soft-boiled eggs, sweet corn, and sliced scallions for topping",
    ],
    steps: [
      "Sauté minced ginger, garlic, and scallion whites in sesame oil until fragrant and lightly golden.",
      "Whisk in the miso and sesame paste, cooking gently for one minute to deepen the umami aroma.",
      "Gradually ladle in hot broth and keep at a bare simmer—avoid boiling so the miso stays vibrant.",
      "Divide cooked ramen noodles into warmed bowls, ladle over the broth, and arrange eggs, corn, and greens.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Hana Watanabe",
        body: "A drop of chili crisp and a small pat of butter right before serving makes this taste like Sapporo.",
        createdAt: "3 hours ago",
      },
      {
        id: "c2",
        authorName: "Tariq Mansour",
        body: "Used kombu-shiitake stock for a vegetarian version and the broth was still remarkably rich.",
        createdAt: "3 days ago",
      },
    ],
  },
  {
    id: "ratatouille",
    authorId: "seed_claire",
    translationKey: "ratatouille",
    title: "Provençal Ratatouille",
    description:
      "Roasted zucchini, eggplant, bell peppers, and ripe tomatoes infused with garlic and thyme.",
    imageUrl: "/images/ratatouille.jpg",
    cuisine: "french",
    difficulty: "medium",
    prepMinutes: 25,
    cookMinutes: 40,
    servings: 4,
    authorName: "Claire Moreau",
    likesCount: 29,
    ingredients: [
      "2 medium zucchini and 1 slender eggplant, sliced into thin rounds",
      "4 ripe Roma tomatoes, thinly sliced",
      "1 roasted red bell pepper and 400 g crushed tomatoes for the piperade base",
      "3 cloves garlic, fresh thyme sprigs, and 3 tbsp olive oil",
      "Flaky sea salt, cracked black pepper, and fresh basil leaves",
    ],
    steps: [
      "Simmer crushed tomatoes with garlic, roasted bell pepper, olive oil, and thyme until thick and velvety.",
      "Spread the warm tomato base evenly across a cast-iron skillet or baking dish.",
      "Arrange alternating rounds of zucchini, eggplant, and tomato in tight concentric spirals on top.",
      "Brush with olive oil, cover with parchment, bake at 190°C for 30 minutes, then uncover 10 minutes to caramelize.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Julien Mercier",
        body: "Even better the next day on toasted sourdough with a crumble of goat cheese.",
        createdAt: "6 hours ago",
      },
      {
        id: "c2",
        authorName: "Amira Khelifi",
        body: "Using a mandoline to slice everything evenly made the spiral look straight out of a bistro!",
        createdAt: "4 days ago",
      },
    ],
  },
  {
    id: "chipotle-tacos",
    authorId: "seed_mateo",
    translationKey: "chipotle-tacos",
    title: "Smoky Chipotle Bean Tacos",
    description:
      "Warm corn tortillas filled with spiced black beans, crisp cabbage slaw, and lime crema.",
    imageUrl: "/images/chipotle-tacos.jpg",
    cuisine: "mexican",
    difficulty: "easy",
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 3,
    authorName: "Mateo Silva",
    likesCount: 51,
    ingredients: [
      "9 small stone-ground corn tortillas",
      "400 g cooked black beans, drained and rinsed",
      "2 chipotle peppers in adobo, finely chopped with 1 tbsp sauce",
      "200 g shredded green cabbage tossed with fresh lime juice",
      "80 ml sour cream or crema, fresh cilantro, and diced white onion",
    ],
    steps: [
      "Simmer black beans with minced chipotle, adobo sauce, cumin, and a splash of water for 8 minutes.",
      "Lightly mash a quarter of the beans in the pan so the filling turns creamy and clings to the tortillas.",
      "Char the corn tortillas directly over a hot dry skillet for 30 seconds per side until pliable.",
      "Spoon in the smoky beans and top generously with crisp cabbage slaw, lime crema, onion, and cilantro.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Camila Rojas",
        body: "Quickest weeknight dinner in my rotation—pickled red onions on top take it over the edge.",
        createdAt: "1 hour ago",
      },
      {
        id: "c2",
        authorName: "Noah Bernard",
        body: "Double-stacking the warm corn tortillas kept every bite intact without tearing.",
        createdAt: "2 days ago",
      },
    ],
  },
  {
    id: "shakshuka",
    authorId: "seed_layla",
    translationKey: "shakshuka",
    title: "Spiced Tomato Shakshuka",
    description:
      "Eggs gently poached in a bubbling skillet of cumin-scented tomatoes, peppers, and fresh herbs.",
    imageUrl: "/images/shakshuka.jpg",
    cuisine: "mediterranean",
    difficulty: "easy",
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 2,
    authorName: "Layla Haddad",
    likesCount: 47,
    ingredients: [
      "4 large fresh eggs",
      "400 g crushed vine-ripened tomatoes",
      "1 red bell pepper and 1 small onion, finely diced",
      "1 tsp toasted cumin, 1 tsp smoked paprika, and a pinch of chili flakes",
      "Fresh flat-leaf parsley, crumbled feta, and crusty bread for dipping",
    ],
    steps: [
      "Soften the diced onion and red bell pepper in warm olive oil until sweet and lightly charred at the edges.",
      "Bloom the garlic, cumin, smoked paprika, and chili flakes for 30 seconds, then pour in the crushed tomatoes.",
      "Simmer the sauce for 10 minutes until rich, then carve four small wells and crack an egg into each.",
      "Cover the skillet and cook 5 to 6 minutes until whites are set and yolks stay runny; scatter herbs and feta.",
    ],
    initialComments: [
      {
        id: "c1",
        authorName: "Rami Khoury",
        body: "Serving straight from the cast-iron pan with warm pita bread is weekend brunch perfection.",
        createdAt: "4 hours ago",
      },
      {
        id: "c2",
        authorName: "Clara Lindqvist",
        body: "Loved the hint of smoked paprika—paired wonderfully with tangy sheep's milk feta.",
        createdAt: "5 days ago",
      },
    ],
  },
];
