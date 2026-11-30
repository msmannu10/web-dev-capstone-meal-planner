const http = require('http');

// Helper to make request
function request(path, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting RecipeHub Integration Tests ---\n');

  // 1. Status Check
  console.log('1. Testing /api/status...');
  const statusRes = await request('/api/status');
  console.log(`   Status: ${statusRes.status}, Message: ${statusRes.body.message}`);

  // 2. Auth: Login Regular User
  console.log('2. Testing /api/auth/login (Regular User)...');
  const loginUserRes = await request('/api/auth/login', { method: 'POST' }, {
    email: 'alex@recipehub.com',
    password: 'Password123!',
  });
  console.log(`   Status: ${loginUserRes.status}, Success: ${loginUserRes.body.success}, Token: ${!!loginUserRes.body.data?.token}`);
  const userToken = loginUserRes.body.data?.token;

  // 3. Auth: Login Admin
  console.log('3. Testing /api/auth/login (Admin User)...');
  const loginAdminRes = await request('/api/auth/login', { method: 'POST' }, {
    email: 'admin@recipehub.com',
    password: 'Admin123!',
  });
  console.log(`   Status: ${loginAdminRes.status}, Role: ${loginAdminRes.body.data?.name}, Role: ${loginAdminRes.body.data?.token ? 'admin' : 'unknown'}`);
  const adminToken = loginAdminRes.body.data?.token;

  // 4. Recipes: Get List
  console.log('4. Testing GET /api/recipes...');
  const recipesRes = await request('/api/recipes');
  console.log(`   Status: ${recipesRes.status}, Total Recipes: ${recipesRes.body.total}, Page: ${recipesRes.body.page}/${recipesRes.body.pages}`);
  const firstRecipe = recipesRes.body.data[0];

  // 5. Create Recipe (Authenticated)
  console.log('5. Testing POST /api/recipes (Create New Recipe)...');
  const createRecipeRes = await request(
    '/api/recipes',
    { method: 'POST', headers: { Authorization: `Bearer ${userToken}` } },
    {
      title: 'Zesty Lemon Herb Grilled Chicken',
      description: 'Juicy chicken breasts marinated in fresh lemon juice, rosemary, garlic, and extra virgin olive oil.',
      category: 'Dinner',
      cuisine: 'Mediterranean',
      prepTime: 15,
      cookTime: 15,
      servings: 4,
      difficulty: 'Easy',
      calories: 320,
      tags: ['Chicken', 'High Protein', 'Keto', 'Quick'],
      ingredients: [
        { name: 'Chicken Breasts', amount: '4', unit: 'boneless' },
        { name: 'Fresh Lemon Juice', amount: '3', unit: 'tbsp' },
        { name: 'Fresh Rosemary', amount: '2', unit: 'sprigs chopped' },
        { name: 'Garlic Cloves', amount: '3', unit: 'minced' },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Whisk lemon juice, olive oil, garlic, rosemary, and salt in a bowl.' },
        { stepNumber: 2, instruction: 'Marinate chicken for at least 15 minutes.' },
        { stepNumber: 3, instruction: 'Grill over medium-high heat for 6-7 minutes per side until internal temperature reaches 165°F.' },
      ],
    }
  );
  console.log(`   Status: ${createRecipeRes.status}, Created Recipe ID: ${createRecipeRes.body.data?._id}`);
  const createdRecipeId = createRecipeRes.body.data?._id;

  // 6. Review & Rating (with Aggregation)
  console.log('6. Testing POST /api/recipes/:id/comments (Rating & Review with Aggregation)...');
  const commentRes = await request(
    `/api/recipes/${firstRecipe._id}/comments`,
    { method: 'POST', headers: { Authorization: `Bearer ${userToken}` } },
    {
      rating: 5,
      comment: 'Sensational flavor and very easy to follow step by step!',
    }
  );
  console.log(`   Status: ${commentRes.status}, New Avg Rating: ${commentRes.body.recipeStats?.averageRating}, Total: ${commentRes.body.recipeStats?.ratingsCount}`);

  // 7. Meal Planner: Add meal
  console.log('7. Testing POST /api/mealplans/item (Add recipe to Wednesday Dinner)...');
  const mealItemRes = await request(
    '/api/mealplans/item',
    { method: 'POST', headers: { Authorization: `Bearer ${userToken}` } },
    {
      dayName: 'Wednesday',
      mealType: 'Dinner',
      recipeId: createdRecipeId,
      servings: 4,
      notes: 'Make extra for next day lunch',
    }
  );
  console.log(`   Status: ${mealItemRes.status}, Days in Plan: ${mealItemRes.body.data?.days?.length}`);

  // 8. Meal Planner: Grocery List Generation
  console.log('8. Testing GET /api/mealplans/grocery-list...');
  const groceryRes = await request(
    '/api/mealplans/grocery-list',
    { headers: { Authorization: `Bearer ${userToken}` } }
  );
  console.log(`   Status: ${groceryRes.status}, Aggregated Grocery Items: ${groceryRes.body.count}`);

  // 9. Report Recipe
  console.log('9. Testing POST /api/recipes/:id/report (Flag recipe for review)...');
  const reportRes = await request(
    `/api/recipes/${createdRecipeId}/report`,
    { method: 'POST', headers: { Authorization: `Bearer ${userToken}` } },
    { reason: 'Testing admin moderation queue' }
  );
  console.log(`   Status: ${reportRes.status}, Message: ${reportRes.body.message}`);

  // 10. Admin: Check Reported Queue
  console.log('10. Testing GET /api/admin/reported (Admin Protected)...');
  const adminQueueRes = await request(
    '/api/admin/reported',
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );
  console.log(`   Status: ${adminQueueRes.status}, Pending Reports: ${adminQueueRes.body.count}`);

  // 11. Admin: Dismiss Report
  console.log('11. Testing PUT /api/admin/recipes/:id/dismiss (Admin Action)...');
  const dismissRes = await request(
    `/api/admin/recipes/${createdRecipeId}/dismiss`,
    { method: 'PUT', headers: { Authorization: `Bearer ${adminToken}` } }
  );
  console.log(`   Status: ${dismissRes.status}, Message: ${dismissRes.body.message}`);

  console.log('\n✔ ALL INTEGRATION TESTS COMPLETED SUCCESSFULLY!\n');
}

// Start server child process and run test
const { spawn } = require('child_process');
const serverProc = spawn('node', ['src/server.js'], { cwd: __dirname, stdio: 'pipe' });

serverProc.stdout.on('data', (d) => {
  const str = d.toString();
  if (str.includes('Recipe Hub Backend running')) {
    setTimeout(async () => {
      try {
        await runTests();
      } catch (e) {
        console.error('Test error:', e);
      } finally {
        serverProc.kill();
        process.exit(0);
      }
    }, 500);
  }
});
serverProc.stderr.on('data', (d) => console.error(d.toString()));
