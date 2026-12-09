import img0 from '@/assets/jamos-classic-chicken-stew-dish.webp.asset.json';
import img1 from '@/assets/chicken-in-groundnut-sauce-dish.webp.asset.json';
import img2 from '@/assets/jamos-chicken-pilau-dish.webp.asset.json';
import img3 from '@/assets/garlic-ginger-grilled-chicken-dish.webp.asset.json';
import img4 from '@/assets/jamos-chicken-curry-dish.webp.asset.json';
import img5 from '@/assets/jamos-chicken-vegetable-soup-dish.webp.asset.json';
export type Recipe = {
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  productSlug: string;
  productName: string;
  chickenQuantity: string;
  quantity: number;
  servings: number;
  prepTime: string;
  cookTime: string;
  ingredients: string[];
  preparation: string[];
  steps: string[];
  accompaniments: string[];
  tips: string[];
};

export const foodSafety = [
  'Keep raw chicken chilled and separate from ready-to-eat foods. Wash hands, utensils and surfaces after handling it.',
  'Cook chicken until the thickest part reaches 74°C; the juices should run clear and there should be no pink meat.',
  'Refrigerate leftovers within two hours and reheat until steaming hot before serving.',
];

export const recipes: Recipe[] = [
  {
    slug: 'jamos-classic-chicken-stew', title: 'JAMOS Classic Chicken Stew', category: 'Chicken stews',
    description: 'A rich tomato and onion stew with tender chicken, suited to an everyday family meal.',
    image: img0.url,
    productSlug: 'whole-broiler', productName: 'Whole Dressed Broiler', chickenQuantity: '1 whole chicken, cut into portions', quantity: 1,
    servings: 4, prepTime: '20 minutes', cookTime: '45 minutes',
    ingredients: ['1 whole broiler chicken, portioned', '3 tablespoons cooking oil', '2 large onions, sliced', '4 tomatoes, chopped', '2 tablespoons tomato paste', '3 garlic cloves, crushed', '1 teaspoon grated ginger', '1 teaspoon salt', '½ teaspoon black pepper', '500ml water or chicken stock', '1 chopped green pepper'],
    preparation: ['Pat the chicken portions dry and season with half the salt and the black pepper.', 'Chop the vegetables and measure the stock before heating the pan.'],
    steps: ['Heat oil in a heavy pan and brown the chicken portions on all sides; remove and set aside.', 'Fry onions for 5 minutes, then add garlic and ginger for 1 minute.', 'Add tomatoes, tomato paste and green pepper. Cook until the tomatoes soften.', 'Return the chicken, add stock and remaining salt, then cover and simmer gently for 25–30 minutes.', 'Turn the portions occasionally and simmer uncovered until the sauce thickens and the chicken is fully cooked.'],
    accompaniments: ['Steamed rice', 'Matooke', 'Posho'], tips: ['Browning the chicken adds flavour; do not crowd the pan.', 'Add a little stock if the sauce reduces before the chicken is cooked.'],
  },
  {
    slug: 'chicken-in-groundnut-sauce', title: 'Chicken in Groundnut Sauce', category: 'Traditional Ugandan recipes',
    description: 'A comforting Ugandan-style local chicken dish finished with a creamy, savoury groundnut sauce.',
    image: img1.url,
    productSlug: 'whole-local', productName: 'Whole Local Chicken', chickenQuantity: '1 whole local chicken, portioned', quantity: 1,
    servings: 4, prepTime: '15 minutes', cookTime: '60 minutes',
    ingredients: ['1 whole local chicken, portioned', '2 onions, chopped', '3 tomatoes, chopped', '2 garlic cloves, crushed', '250g smooth groundnut paste', '750ml water or stock', '1 teaspoon salt', '1 chopped carrot', '1 chopped green pepper'],
    preparation: ['Mix the groundnut paste with 250ml warm water until smooth.', 'Season the chicken and prepare all vegetables.'],
    steps: ['Place chicken, onion, garlic and 500ml stock in a covered pot; simmer for 25 minutes.', 'Add tomatoes, carrot and green pepper, then cook for 10 minutes.', 'Stir in the diluted groundnut paste and salt.', 'Cover loosely and cook on low heat for 20–25 minutes, stirring often to prevent sticking.', 'Add a little hot water if needed and cook until the sauce is creamy and the chicken reaches 74°C.'],
    accompaniments: ['Matooke', 'Cassava', 'Rice'], tips: ['Local chicken benefits from gentle simmering.', 'Stir groundnut sauce frequently and keep the heat low.'],
  },
  {
    slug: 'jamos-chicken-pilau', title: 'JAMOS Chicken Pilau', category: 'Pilau and rice dishes',
    description: 'Fragrant one-pot rice with chicken, warming spices and caramelised onions.',
    image: img2.url,
    productSlug: 'chicken-breast', productName: 'Chicken Breast', chickenQuantity: '1kg chicken breast, cubed', quantity: 1000,
    servings: 5, prepTime: '25 minutes', cookTime: '40 minutes',
    ingredients: ['1kg chicken breast, cubed', '500g long-grain rice', '3 tablespoons oil', '2 large onions, thinly sliced', '3 garlic cloves, crushed', '1 tablespoon grated ginger', '2 tablespoons pilau masala', '1 teaspoon salt', '1 litre hot chicken stock', '2 chopped tomatoes'],
    preparation: ['Rinse the rice until the water runs mostly clear, then drain.', 'Season the chicken and mix the garlic, ginger and pilau masala with 2 tablespoons water.'],
    steps: ['Brown the chicken in half the oil and set aside.', 'Add remaining oil and cook onions until deep golden brown.', 'Add the spice paste and tomatoes; fry for 3 minutes while stirring.', 'Return the chicken, add rice and stir gently to coat every grain.', 'Add hot stock and salt, cover and cook on low heat for 18–20 minutes.', 'Leave covered for 10 minutes, then fluff with a fork.'],
    accompaniments: ['Kachumbari', 'Sliced avocado', 'Plain yoghurt'], tips: ['Use a tight-fitting lid and avoid stirring while the rice cooks.', 'Check the chicken pieces are cooked through before serving.'],
  },
  {
    slug: 'garlic-ginger-grilled-chicken', title: 'Garlic and Ginger Grilled Chicken', category: 'Grilled and roasted chicken',
    description: 'Juicy drumsticks marinated with garlic, ginger and lemon, then grilled until lightly charred.',
    image: img3.url,
    productSlug: 'drumsticks', productName: 'Drumsticks', chickenQuantity: '1kg chicken drumsticks', quantity: 1000,
    servings: 4, prepTime: '15 minutes plus marinating', cookTime: '35 minutes',
    ingredients: ['1kg chicken drumsticks', '4 garlic cloves, crushed', '2 tablespoons grated ginger', '3 tablespoons lemon juice', '2 tablespoons cooking oil', '1 teaspoon salt', '1 teaspoon paprika', '½ teaspoon black pepper'],
    preparation: ['Pat drumsticks dry and make two shallow cuts in the thickest part of each.', 'Mix the remaining ingredients into a marinade and coat the chicken.', 'Cover and refrigerate for at least 2 hours, or overnight for more flavour.'],
    steps: ['Preheat a grill or oven to 200°C.', 'Arrange the drumsticks on a rack and discard used marinade.', 'Grill or bake for 30–35 minutes, turning every 10 minutes.', 'Check the thickest piece reaches 74°C, then rest for 5 minutes before serving.'],
    accompaniments: ['Chips', 'Grilled vegetables', 'Fresh salad'], tips: ['Keep raw marinade away from cooked food.', 'Turn regularly so the outside does not burn before the centre cooks.'],
  },
  {
    slug: 'jamos-chicken-curry', title: 'JAMOS Chicken Curry', category: 'Chicken curries',
    description: 'Tender chicken in a gently spiced tomato curry, easy to adjust for mild or bold tastes.',
    image: img4.url,
    productSlug: 'whole-broiler', productName: 'Whole Dressed Broiler', chickenQuantity: '1 whole chicken, portioned', quantity: 1,
    servings: 4, prepTime: '20 minutes', cookTime: '40 minutes',
    ingredients: ['1 whole broiler chicken, portioned', '2 tablespoons oil', '2 onions, chopped', '3 garlic cloves, crushed', '1 tablespoon grated ginger', '2 tablespoons curry powder', '4 tomatoes, blended', '400ml coconut milk', '1 teaspoon salt', '2 chopped carrots', 'Coriander leaves to serve'],
    preparation: ['Season the chicken with salt and set aside.', 'Chop the onions and carrots, crush the garlic and grate the ginger.'],
    steps: ['Brown the chicken in oil and set aside.', 'Cook onions for 5 minutes, then add garlic, ginger and curry powder for 1 minute.', 'Add tomatoes and carrots; simmer for 8 minutes.', 'Return chicken and stir in coconut milk.', 'Cover and cook gently for 25 minutes, until the chicken reaches 74°C and the carrots are tender.', 'Garnish with coriander and serve hot.'],
    accompaniments: ['Rice', 'Chapati', 'Steamed greens'], tips: ['Fry the curry powder briefly for a fuller flavour.', 'Keep coconut milk at a gentle simmer to preserve its texture.'],
  },
  {
    slug: 'jamos-chicken-vegetable-soup', title: 'JAMOS Chicken Vegetable Soup', category: 'Chicken soups',
    description: 'A clear, nourishing soup with local chicken and colourful vegetables.',
    image: img5.url,
    productSlug: 'whole-local', productName: 'Whole Local Chicken', chickenQuantity: '1 whole local chicken, portioned', quantity: 1,
    servings: 6, prepTime: '20 minutes', cookTime: '60 minutes',
    ingredients: ['1 whole local chicken, portioned', '2 litres water', '2 onions, chopped', '3 carrots, sliced', '2 potatoes, cubed', '2 tomatoes, chopped', '2 garlic cloves, crushed', '1 teaspoon grated ginger', '1 teaspoon salt', '100g shredded cabbage', 'Chopped spring onion to serve'],
    preparation: ['Rinse and portion the chicken using clean equipment.', 'Prepare the vegetables and keep them chilled until needed.'],
    steps: ['Combine chicken, water, onion, garlic and ginger in a large pot.', 'Bring to a boil, skim the surface, then reduce to a gentle simmer for 30 minutes.', 'Add carrots, potatoes, tomatoes and salt; simmer for 20 minutes.', 'Check the chicken is fully cooked, then add cabbage for the final 5 minutes.', 'Adjust seasoning and serve hot with spring onion.'],
    accompaniments: ['Crusty bread', 'Rice', 'Steamed cassava'], tips: ['Simmer gently for a clearer broth.', 'Add delicate cabbage near the end so it retains colour and texture.'],
  },
];

export function getRecipe(slug: string) { return recipes.find(recipe => recipe.slug === slug); }
