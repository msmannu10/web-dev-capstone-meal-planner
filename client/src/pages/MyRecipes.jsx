import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChefHat, PlusCircle, Heart } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';
import MealSlotModal from '../components/MealSlotModal';

export default function MyRecipes() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('created'); // 'created' | 'saved'
  const [createdRecipes, setCreatedRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [plannerModalRecipe, setPlannerModalRecipe] = useState(null);

  const fetchData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      // Fetch created recipes
      const createdRes = await apiFetch(`/recipes/user/me`);
      if (createdRes.success) {
        setCreatedRecipes(createdRes.data || []);
      }

      // Fetch user profile with populated saved recipes
      const meRes = await apiFetch('/auth/me');
      if (meRes.success && meRes.data && meRes.data.savedRecipes) {
        setSavedRecipes(meRes.data.savedRecipes || []);
      }
    } catch (err) {
      console.error('Error fetching user recipes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  if (!user) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <Bookmark size={48} style={{ color: '#ea580c', opacity: 0.4, marginBottom: 16 }} />
        <h2>Please log in to view your recipe cookbook</h2>
        <Link to="/login" className="btn btn-primary" style={{ marginTop: 16 }}>
          Log In
        </Link>
      </div>
    );
  }

  const recipesToShow = activeTab === 'created' ? createdRecipes : savedRecipes;

  return (
    <div className="main-content">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 28,
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: 20,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>My Recipe Collection</h1>
          <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
            Manage the recipes you have shared and your bookmarked favourites
          </p>
        </div>

        <Link to="/create-recipe" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Recipe</span>
        </Link>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
        <button
          type="button"
          onClick={() => setActiveTab('created')}
          style={{
            padding: '10px 20px',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: '0.92rem',
            border: `1px solid ${activeTab === 'created' ? '#ea580c' : '#e2e8f0'}`,
            background: activeTab === 'created' ? '#ffedd5' : '#ffffff',
            color: activeTab === 'created' ? '#ea580c' : '#64748b',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <ChefHat size={18} />
          <span>My Published Recipes ({createdRecipes.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          style={{
            padding: '10px 20px',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: '0.92rem',
            border: `1px solid ${activeTab === 'saved' ? '#ea580c' : '#e2e8f0'}`,
            background: activeTab === 'saved' ? '#ffedd5' : '#ffffff',
            color: activeTab === 'saved' ? '#ea580c' : '#64748b',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Bookmark size={18} />
          <span>Saved Favourites ({savedRecipes.length})</span>
        </button>
      </div>

      {/* Content Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <ChefHat size={40} className="spinning" style={{ opacity: 0.5, marginBottom: 12 }} />
          <p>Loading your recipe stash...</p>
        </div>
      ) : recipesToShow.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: '#ffffff',
            borderRadius: 16,
            border: '1px solid #e2e8f0',
          }}
        >
          <Bookmark size={44} style={{ color: '#cbd5e1', marginBottom: 12 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 6 }}>
            {activeTab === 'created' ? 'You haven’t published any recipes yet' : 'No saved favourites yet'}
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: 20 }}>
            {activeTab === 'created'
              ? 'Share your signature home cooked meals with the community.'
              : 'Click the bookmark icon on any recipe to save it here for quick access.'}
          </p>

          {activeTab === 'created' ? (
            <Link to="/create-recipe" className="btn btn-primary">
              Create Your First Recipe
            </Link>
          ) : (
            <Link to="/" className="btn btn-secondary">
              Explore Recipes
            </Link>
          )}
        </div>
      ) : (
        <div className="recipes-grid">
          {recipesToShow.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              onOpenMealSlot={(r) => setPlannerModalRecipe(r)}
            />
          ))}
        </div>
      )}

      {plannerModalRecipe && (
        <MealSlotModal
          recipe={plannerModalRecipe}
          onClose={() => setPlannerModalRecipe(null)}
          onSuccess={() => alert('Recipe added to your meal plan!')}
        />
      )}
    </div>
  );
}
