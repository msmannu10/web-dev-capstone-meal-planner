import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, Star, Heart, Bookmark, CalendarPlus, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RecipeCard({
  recipe,
  onOpenMealSlot,
  onLike,
}) {
  const { user, toggleSaveRecipe, isRecipeSaved } = useAuth();
  const saved = isRecipeSaved(recipe._id);

  const isLiked =
    user && recipe.likes && recipe.likes.some((id) => (typeof id === 'string' ? id : id._id || id.toString()) === user._id.toString());

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleSaveRecipe(recipe._id);
    } catch (err) {
      alert(err.message || 'Please log in to save recipes');
    }
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onLike) onLike(recipe._id);
  };

  const handleAddToPlanner = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onOpenMealSlot) onOpenMealSlot(recipe);
  };

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <div className="card recipe-card">
      <Link to={`/recipe/${recipe._id}`} className="recipe-card-img-wrap">
        <img
          src={
            recipe.imageUrl ||
            'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80'
          }
          alt={recipe.title}
          className="recipe-card-img"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="recipe-card-top-badges">
          <span className="badge badge-amber">{recipe.category || 'Dinner'}</span>
          {recipe.difficulty && (
            <span
              className={`badge ${
                recipe.difficulty === 'Easy'
                  ? 'badge-green'
                  : recipe.difficulty === 'Medium'
                  ? 'badge-blue'
                  : 'badge-purple'
              }`}
            >
              {recipe.difficulty}
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="recipe-card-actions">
          <button
            type="button"
            className={`icon-btn-circle ${isLiked ? 'active' : ''}`}
            onClick={handleLike}
            title={isLiked ? 'Unlike' : 'Like'}
          >
            <Heart size={18} fill={isLiked ? '#ef4444' : 'none'} />
          </button>

          <button
            type="button"
            className={`icon-btn-circle ${saved ? 'active' : ''}`}
            onClick={handleSave}
            title={saved ? 'Remove from Saved' : 'Save Recipe'}
            style={{ color: saved ? '#ea580c' : undefined }}
          >
            <Bookmark size={18} fill={saved ? '#ea580c' : 'none'} />
          </button>
        </div>
      </Link>

      <div className="recipe-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 700 }}>
            {recipe.cuisine || 'International'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.84rem' }}>
            <Star size={15} fill="#f59e0b" color="#f59e0b" />
            <span style={{ fontWeight: 700, color: '#0f172a' }}>
              {recipe.averageRating > 0 ? recipe.averageRating.toFixed(1) : 'New'}
            </span>
            {recipe.ratingsCount > 0 && (
              <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>({recipe.ratingsCount})</span>
            )}
          </div>
        </div>

        <Link to={`/recipe/${recipe._id}`} className="recipe-card-title">
          {recipe.title}
        </Link>

        <p className="recipe-card-desc">{recipe.description}</p>

        {/* Quick meta footer */}
        <div className="recipe-card-meta">
          <div className="recipe-meta-item" title="Total Time">
            <Clock size={15} />
            <span>{totalTime} min</span>
          </div>

          <div className="recipe-meta-item" title="Servings">
            <Users size={15} />
            <span>{recipe.servings || 4} serv</span>
          </div>

          {recipe.calories > 0 && (
            <div className="recipe-meta-item" title="Calories">
              <Flame size={15} />
              <span>{recipe.calories} kcal</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAddToPlanner}
            title="Add to Weekly Meal Plan"
            style={{ padding: '4px 8px', fontSize: '0.78rem' }}
          >
            <CalendarPlus size={14} />
            <span>Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
