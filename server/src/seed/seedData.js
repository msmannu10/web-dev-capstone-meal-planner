const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Comment = require('../models/Comment');
const MealPlan = require('../models/MealPlan');

const sampleRecipes = [
  {
    title: 'Authentic Creamy Spaghetti Carbonara',
    description: 'A classic Roman pasta dish made with crispy guanciale, fresh egg yolks, sharp Pecorino Romano cheese, and coarse black pepper. Rich, comforting, and quick.',
    category: 'Dinner',
    cuisine: 'Italian',
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: 'Medium',
    imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=1000&q=80',
    calories: 620,
    tags: ['Pasta', 'Italian', 'Classic', 'Quick Dinner'],
    ingredients: [
      { name: 'Spaghetti', amount: '400', unit: 'g' },
      { name: 'Guanciale or Pancetta', amount: '150', unit: 'g' },
      { name: 'Fresh Egg Yolks', amount: '4', unit: 'large' },
      { name: 'Whole Egg', amount: '1', unit: 'large' },
      { name: 'Pecorino Romano Cheese', amount: '60', unit: 'g grated' },
      { name: 'Parmigiano Reggiano', amount: '40', unit: 'g grated' },
      { name: 'Freshly Cracked Black Pepper', amount: '2', unit: 'tsp' },
      { name: 'Sea Salt', amount: '1', unit: 'pinch' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Bring a large pot of salted water to a rolling boil and cook spaghetti until just al dente (about 8-9 minutes).' },
      { stepNumber: 2, instruction: 'In a large skillet over medium-low heat, cook the diced guanciale until golden brown and crispy, releasing its aromatic fat.' },
      { stepNumber: 3, instruction: 'In a mixing bowl, whisk together the egg yolks, whole egg, grated Pecorino Romano, Parmigiano, and freshly ground black pepper until creamy.' },
      { stepNumber: 4, instruction: 'Transfer cooked pasta directly to the skillet with guanciale fat off the heat. Let cool slightly for 30 seconds so eggs won’t scramble.' },
      { stepNumber: 5, instruction: 'Pour egg cheese mixture over pasta, tossing vigorously while adding 2-3 tablespoons of starchy pasta water until a silky emulsified sauce coats the pasta.' },
      { stepNumber: 6, instruction: 'Serve immediately topped with extra grated Pecorino and freshly cracked black pepper.' },
    ],
  },
  {
    title: 'Avocado Toast with Poached Eggs & Microgreens',
    description: 'Golden toasted artisan sourdough layered with creamy lime-seasoned smashed avocado, perfectly runny poached eggs, chili flakes, and crisp microgreens.',
    category: 'Breakfast',
    cuisine: 'American',
    prepTime: 10,
    cookTime: 5,
    servings: 2,
    difficulty: 'Easy',
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=80',
    calories: 380,
    tags: ['Breakfast', 'Healthy', 'Vegetarian', 'High Protein'],
    ingredients: [
      { name: 'Artisan Sourdough Bread', amount: '2', unit: 'thick slices' },
      { name: 'Ripe Hass Avocados', amount: '2', unit: 'medium' },
      { name: 'Fresh Organic Eggs', amount: '2', unit: 'large' },
      { name: 'Fresh Lime Juice', amount: '1', unit: 'tbsp' },
      { name: 'Red Chili Flakes', amount: '0.5', unit: 'tsp' },
      { name: 'Everything Bagel Seasoning', amount: '1', unit: 'tsp' },
      { name: 'Fresh Microgreens or Arugula', amount: '1', unit: 'handful' },
      { name: 'Extra Virgin Olive Oil', amount: '1', unit: 'tsp' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Toast sourdough bread slices until golden brown and crisp on the edges.' },
      { stepNumber: 2, instruction: 'Cut avocados in half, remove pit, scoop into a bowl and mash roughly with lime juice, salt, and black pepper.' },
      { stepNumber: 3, instruction: 'Bring a pot of water with 1 tbsp vinegar to a gentle simmer. Create a gentle whirlpool and slip in the cracked eggs. Poach for 3 minutes for a luscious runny yolk.' },
      { stepNumber: 4, instruction: 'Spread the smashed avocado generously over warm toast.' },
      { stepNumber: 5, instruction: 'Carefully top with warm poached eggs, sprinkle chili flakes, bagel seasoning, fresh microgreens, and a light drizzle of olive oil.' },
    ],
  },
  {
    title: 'Fragrant Thai Green Coconut Curry',
    description: 'A vibrant, aromatic Thai curry packed with tender chicken or tofu, crisp bell peppers, bamboo shoots, and fragrant Thai basil simmered in rich coconut milk.',
    category: 'Dinner',
    cuisine: 'Thai',
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    difficulty: 'Medium',
    imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=1000&q=80',
    calories: 520,
    tags: ['Thai', 'Curry', 'Coconut', 'Spicy', 'Gluten Free'],
    ingredients: [
      { name: 'Chicken Breast or Firm Tofu', amount: '500', unit: 'g sliced' },
      { name: 'Thai Green Curry Paste', amount: '3', unit: 'tbsp' },
      { name: 'Full-Fat Coconut Milk', amount: '400', unit: 'ml' },
      { name: 'Chicken or Vegetable Broth', amount: '150', unit: 'ml' },
      { name: 'Bamboo Shoots', amount: '100', unit: 'g' },
      { name: 'Red & Green Bell Peppers', amount: '2', unit: 'sliced' },
      { name: 'Fish Sauce or Soy Sauce', amount: '1.5', unit: 'tbsp' },
      { name: 'Palm Sugar or Brown Sugar', amount: '1', unit: 'tbsp' },
      { name: 'Fresh Thai Basil Leaves', amount: '1', unit: 'cup' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Heat 2 tablespoons of thick coconut cream in a deep skillet over medium heat until oil separates.' },
      { stepNumber: 2, instruction: 'Add green curry paste and fry for 2 minutes until intensely fragrant.' },
      { stepNumber: 3, instruction: 'Add sliced chicken or tofu and stir fry for 3-4 minutes to coat thoroughly.' },
      { stepNumber: 4, instruction: 'Pour in remaining coconut milk, broth, kaffir lime leaves, and bamboo shoots. Bring to a gentle boil, then simmer for 8 minutes.' },
      { stepNumber: 5, instruction: 'Stir in bell peppers, fish sauce, and sugar. Cook for another 3 minutes until bell peppers are tender-crisp.' },
      { stepNumber: 6, instruction: 'Turn off heat, stir in fresh Thai basil leaves, and serve hot with steamed Jasmine rice.' },
    ],
  },
  {
    title: 'Mediterranean Greek Salad with Whipped Feta',
    description: 'Crisp English cucumbers, vine-ripened tomatoes, Kalamata olives, and thinly sliced red onions tossed in oregano vinaigrette, served alongside smooth whipped feta.',
    category: 'Salad',
    cuisine: 'Mediterranean',
    prepTime: 15,
    cookTime: 0,
    servings: 3,
    difficulty: 'Easy',
    imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1000&q=80',
    calories: 290,
    tags: ['Salad', 'Healthy', 'Vegetarian', 'Keto', 'Mediterranean'],
    ingredients: [
      { name: 'English Cucumbers', amount: '2', unit: 'chopped' },
      { name: 'Vine Tomatoes', amount: '3', unit: 'cut into wedges' },
      { name: 'Kalamata Olives', amount: '0.5', unit: 'cup pitted' },
      { name: 'Red Onion', amount: '0.5', unit: 'thinly sliced' },
      { name: 'Greek Feta Cheese', amount: '200', unit: 'g' },
      { name: 'Greek Yogurt', amount: '2', unit: 'tbsp' },
      { name: 'Extra Virgin Olive Oil', amount: '3', unit: 'tbsp' },
      { name: 'Red Wine Vinegar', amount: '1.5', unit: 'tbsp' },
      { name: 'Dried Oregano', amount: '1', unit: 'tsp' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Blend feta cheese, Greek yogurt, 1 tbsp olive oil, and a splash of cold water in a food processor until light and fluffy.' },
      { stepNumber: 2, instruction: 'In a large salad bowl, combine cucumbers, tomatoes, Kalamata olives, and red onion.' },
      { stepNumber: 3, instruction: 'Whisk olive oil, red wine vinegar, dried oregano, salt, and black pepper into a simple dressing.' },
      { stepNumber: 4, instruction: 'Spread whipped feta onto the base of a serving platter, pile the dressed Mediterranean vegetables on top, and garnish with extra oregano.' },
    ],
  },
  {
    title: 'Superberry Acai & Chia Smoothie Bowl',
    description: 'Thick, frosty acai and mixed berry blend crowned with sliced bananas, toasted granola, organic chia seeds, and raw honey drizzle.',
    category: 'Breakfast',
    cuisine: 'International',
    prepTime: 10,
    cookTime: 0,
    servings: 1,
    difficulty: 'Easy',
    imageUrl: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=1000&q=80',
    calories: 340,
    tags: ['Smoothie', 'Antioxidants', 'Breakfast', 'Vegan', 'Superfood'],
    ingredients: [
      { name: 'Frozen Acai Puree or Berries', amount: '150', unit: 'g' },
      { name: 'Frozen Banana', amount: '1', unit: 'sliced' },
      { name: 'Almond Milk', amount: '60', unit: 'ml' },
      { name: 'Oat Honey Granola', amount: '3', unit: 'tbsp' },
      { name: 'Fresh Blueberries & Strawberries', amount: '0.5', unit: 'cup' },
      { name: 'Chia Seeds', amount: '1', unit: 'tsp' },
      { name: 'Raw Honey or Agave', amount: '1', unit: 'tsp' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Add frozen berries, banana, and a small splash of almond milk to high-speed blender.' },
      { stepNumber: 2, instruction: 'Blend on low until super thick, soft-serve ice cream consistency is reached.' },
      { stepNumber: 3, instruction: 'Scoop into a chilled bowl and smooth the surface.' },
      { stepNumber: 4, instruction: 'Decoratively arrange fresh strawberries, blueberries, crunchy granola, chia seeds, and drizzle with honey.' },
    ],
  },
  {
    title: 'Warm Molten Chocolate Lava Cake',
    description: 'Individual decadent dark chocolate cakes with a luscious, warm melted chocolate center that flows when cut open. Served with vanilla bean ice cream.',
    category: 'Dessert',
    cuisine: 'French',
    prepTime: 15,
    cookTime: 12,
    servings: 2,
    difficulty: 'Medium',
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=80',
    calories: 450,
    tags: ['Dessert', 'Chocolate', 'Baking', 'French'],
    ingredients: [
      { name: 'Bittersweet Dark Chocolate (70%)', amount: '100', unit: 'g' },
      { name: 'Unsalted Butter', amount: '60', unit: 'g' },
      { name: 'Eggs', amount: '2', unit: 'whole' },
      { name: 'Egg Yolk', amount: '1', unit: 'large' },
      { name: 'Powdered Confectioner Sugar', amount: '40', unit: 'g' },
      { name: 'All-Purpose Flour', amount: '2', unit: 'tbsp' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Preheat oven to 200°C (400°F). Butter two 6-ounce ramekins and dust with cocoa powder.' },
      { stepNumber: 2, instruction: 'Melt dark chocolate and butter together in a heatproof bowl set over simmering water; stir until smooth.' },
      { stepNumber: 3, instruction: 'In another bowl, whisk eggs, egg yolk, powdered sugar, and vanilla until pale and slightly thick.' },
      { stepNumber: 4, instruction: 'Fold chocolate mixture into eggs, then gently fold in flour until just combined.' },
      { stepNumber: 5, instruction: 'Divide batter between ramekins and bake for 11-13 minutes until sides are set but center is still soft.' },
      { stepNumber: 6, instruction: 'Invert onto plates and serve immediately with vanilla ice cream.' },
    ],
  },
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recipe_hub';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB for seeding...');

    // 1. Admin user
    let admin = await User.findOne({ email: 'admin@recipehub.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Administrator',
        email: 'admin@recipehub.com',
        password: 'Admin123!',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
        bio: 'RecipeHub Platform Administrator & Content Moderator',
      });
      console.log('Created Admin user: admin@recipehub.com (Password: Admin123!)');
    }

    // 2. Demo chef
    let chef = await User.findOne({ email: 'chef@recipehub.com' });
    if (!chef) {
      chef = await User.create({
        name: 'Chef Isabella Rossi',
        email: 'chef@recipehub.com',
        password: 'Password123!',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=300&q=80',
        bio: 'Culinary artist, cookbook author, and Italian cuisine enthusiast.',
      });
      console.log('Created Demo Chef: chef@recipehub.com (Password: Password123!)');
    }

    // 3. Regular user
    let user = await User.findOne({ email: 'alex@recipehub.com' });
    if (!user) {
      user = await User.create({
        name: 'Alex Johnson',
        email: 'alex@recipehub.com',
        password: 'Password123!',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        bio: 'Avid home cook and meal planning fan!',
      });
      console.log('Created Regular User: alex@recipehub.com (Password: Password123!)');
    }

    // 4. Recipes
    const count = await Recipe.countDocuments();
    if (count === 0) {
      const recipesToInsert = sampleRecipes.map((r, idx) => ({
        ...r,
        author: chef._id,
        authorName: chef.name,
        averageRating: 0,
        ratingsCount: 0,
        // Mark one recipe as reported for Admin moderation showcase
        isReported: idx === 2,
        reportReason: idx === 2 ? 'Contains ingredient list formatting question - please verify.' : '',
        reportedBy: idx === 2 ? user._id : undefined,
        reportedAt: idx === 2 ? new Date() : undefined,
      }));

      const inserted = await Recipe.insertMany(recipesToInsert);
      console.log(`Successfully seeded ${inserted.length} starter recipes!`);

      // 5. Seed Comments & run Mongoose aggregation for average ratings
      for (const recipe of inserted) {
        await Comment.create({
          recipe: recipe._id,
          user: user._id,
          userName: user.name,
          userAvatar: user.avatar,
          rating: 5,
          comment: `Made this for dinner last night and it was a massive hit! Instructions were crystal clear.`,
        });
        // Run aggregation
        await Comment.calculateAverageRating(recipe._id);
      }
      console.log('Seeded comments and calculated initial aggregated ratings.');
    }

    return true;
  } catch (error) {
    console.log('Seed warning (MongoDB may be offline):', error.message);
    return false;
  }
};

if (require.main === module) {
  seedDB().then(() => {
    mongoose.connection.close();
    process.exit(0);
  });
}

module.exports = { seedDB, sampleRecipes };
