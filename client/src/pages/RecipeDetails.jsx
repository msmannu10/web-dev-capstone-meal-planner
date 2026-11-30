import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Users,
  Star,
  Heart,
  Bookmark,
  CalendarPlus,
  Share2,
  Flag,
  ChefHat,
  CheckCircle2,
  Circle,
  MessageSquare,
  Edit,
  Trash2,
  Flame,
  ArrowLeft,
} from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MealSlotModal from '../components/MealSlotModal';
import ReportModal from '../components/ReportModal';

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleSaveRecipe, isRecipeSaved, isAdmin } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Servings calculator
  const [servingsMultiplier, setServingsMultiplier] = useState(1);
  const [baseServings, setBaseServings] = useState(4);

  // Ingredients and Steps completion tracking
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});

  // Review Form
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Modals
  const [showPlannerModal, setShowPlannerModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const fetchRecipeDetails = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(`/recipes/${id}`);
      if (res.success && res.data) {
        setRecipe(res.data);
        setBaseServings(res.data.servings || 4);
      }

      // Fetch comments
      const commRes = await apiFetch(`/recipes/${id}/comments`);
      if (commRes.success) {
        setComments(commRes.data || []);
      }
    } catch (err) {
      console.error('Error fetching recipe:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipeDetails();
  }, [id]);

  const handleServingsChange = (delta) => {
    const current = Math.round(baseServings * servingsMultiplier);
    const next = Math.max(1, current + delta);
    setServingsMultiplier(next / baseServings);
  };

  const toggleIngredientCheck = (idx) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleStepComplete = (idx) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleLike = async () => {
    try {
      const res = await apiFetch(`/recipes/${id}/like`, { method: 'POST' });
      if (res.success) {
        setRecipe((prev) => {
          const currentLikes = prev.likes || [];
          const updatedLikes = res.liked
            ? [...currentLikes, user._id]
            : currentLikes.filter((uid) => uid.toString() !== user._id.toString());
          return { ...prev, likes: updatedLikes };
        });
      }
    } catch (err) {
      alert(err.message || 'Please log in to like recipes');
    }
  };

  const handleSave = async () => {
    try {
      await toggleSaveRecipe(id);
    } catch (err) {
      alert(err.message || 'Please log in to save recipes');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to submit a review');
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await apiFetch(`/recipes/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ rating: newRating, comment: newComment }),
      });

      if (res.success) {
        setNewComment('');
        // Update recipe stats with newly aggregated rating
        if (res.recipeStats) {
          setRecipe((prev) => ({
            ...prev,
            averageRating: res.recipeStats.averageRating,
            ratingsCount: res.recipeStats.ratingsCount,
          }));
        }
        // Refetch comments
        const commRes = await apiFetch(`/recipes/${id}/comments`);
        if (commRes.success) setComments(commRes.data || []);
        alert('Thank you for rating and reviewing this recipe!');
      }
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (window.confirm('Are you sure you want to delete this recipe? This cannot be undone.')) {
      try {
        await apiFetch(`/recipes/${id}`, { method: 'DELETE' });
        alert('Recipe deleted successfully');
        navigate('/');
      } catch (err) {
        alert(err.message || 'Failed to delete recipe');
      }
    }
  };

  if (loading) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '100px 0' }}>
        <ChefHat size={48} className="spinning" style={{ color: '#ea580c', opacity: 0.5, marginBottom: 16 }} />
        <h3>Loading recipe details...</h3>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Recipe not found</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
          Back to Recipes
        </Link>
      </div>
    );
  }

  const saved = isRecipeSaved(id);
  const isLiked =
    user && recipe.likes && recipe.likes.some((uid) => (typeof uid === 'string' ? uid : uid._id || uid.toString()) === user._id.toString());
  const isAuthor = user && (recipe.author === user._id || (recipe.author && recipe.author._id === user._id));
  const canEdit = isAuthor || isAdmin;
  const currentServings = Math.round(baseServings * servingsMultiplier);

  const stepsList = recipe.steps || recipe.instructions || [];

  return (
    <div className="main-content">
      {/* Back button */}
      <div style={{ marginBottom: 20 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', fontWeight: 600, fontSize: '0.9rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Explore</span>
        </Link>
      </div>

      {/* Main Header Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 36,
          background: '#ffffff',
          borderRadius: 24,
          padding: 32,
          border: '1px solid #e2e8f0',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 32,
        }}
      >
        {/* Left: Image with Badges */}
        <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', height: 420 }}>
          <img
            src={recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80'}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8 }}>
            <span className="badge badge-amber">{recipe.category}</span>
            <span className="badge badge-green">{recipe.difficulty}</span>
          </div>

          <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8 }}>
            <button
              onClick={handleLike}
              className={`icon-btn-circle ${isLiked ? 'active' : ''}`}
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart size={20} fill={isLiked ? '#ef4444' : 'none'} />
            </button>

            <button
              onClick={handleSave}
              className={`icon-btn-circle ${saved ? 'active' : ''}`}
              title={saved ? 'Saved' : 'Save'}
              style={{ color: saved ? '#ea580c' : undefined }}
            >
              <Bookmark size={20} fill={saved ? '#ea580c' : 'none'} />
            </button>
          </div>
        </div>

        {/* Right: Info, Meta, & CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: '#0f766e', fontWeight: 800, fontSize: '0.9rem', textTransform: 'uppercase' }}>
                {recipe.cuisine || 'International'} Cuisine
              </span>

              {/* Aggregated Rating */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Star size={18} fill="#f59e0b" color="#f59e0b" />
                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>
                  {recipe.averageRating > 0 ? recipe.averageRating.toFixed(1) : 'New'}
                </span>
                <span style={{ color: '#64748b', fontSize: '0.85rem' }}>({recipe.ratingsCount || comments.length} reviews)</span>
              </div>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.2rem',
                fontWeight: 700,
                lineHeight: 1.25,
                color: '#0f172a',
                marginBottom: 14,
              }}
            >
              {recipe.title}
            </h1>

            <p style={{ color: '#475569', fontSize: '1rem', lineHeight: 1.6, marginBottom: 20 }}>
              {recipe.description}
            </p>

            {/* Author pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, padding: '10px 14px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
              <img
                src={
                  (recipe.author && recipe.author.avatar) ||
                  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=150&q=80'
                }
                alt={recipe.authorName}
                style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Recipe Creator</span>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a' }}>
                  {recipe.authorName || (recipe.author && recipe.author.name) || 'Chef Contributor'}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 12,
                background: '#fff7ed',
                borderRadius: 16,
                padding: '16px 14px',
                border: '1px solid #ffedd5',
                marginBottom: 24,
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9a3412', textTransform: 'uppercase' }}>Prep Time</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#c2410c' }}>{recipe.prepTime || 15}m</div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9a3412', textTransform: 'uppercase' }}>Cook Time</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#c2410c' }}>{recipe.cookTime || 20}m</div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9a3412', textTransform: 'uppercase' }}>Servings</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#c2410c' }}>{recipe.servings || 4}</div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9a3412', textTransform: 'uppercase' }}>Calories</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#c2410c' }}>{recipe.calories || 450}</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowPlannerModal(true)}
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
            >
              <CalendarPlus size={18} />
              <span>Add to Meal Planner</span>
            </button>

            {canEdit && (
              <>
                <Link to={`/edit-recipe/${recipe._id}`} className="btn btn-secondary">
                  <Edit size={16} />
                  <span>Edit</span>
                </Link>
                <button onClick={handleDeleteRecipe} className="btn btn-secondary" style={{ color: '#ef4444' }}>
                  <Trash2 size={16} />
                </button>
              </>
            )}

            <button
              onClick={() => setShowReportModal(true)}
              className="btn btn-secondary"
              title="Report Recipe to Admin"
            >
              <Flag size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Ingredients (with scaling calculator) & Step-by-Step Instructions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 2fr', gap: 32, marginBottom: 40 }}>
        {/* Ingredients Column */}
        <div className="card" style={{ padding: 24, height: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, borderBottom: '1px solid #e2e8f0', paddingBottom: 14 }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Ingredients</h3>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Check off items as you prep</span>
            </div>

            {/* Servings Scaler */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f8fafc', padding: '4px 8px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <button
                type="button"
                onClick={() => handleServingsChange(-1)}
                style={{ width: 26, height: 26, borderRadius: 6, border: 'none', background: '#ffffff', cursor: 'pointer', fontWeight: 800 }}
              >
                -
              </button>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, minWidth: 60, textAlign: 'center' }}>
                {currentServings} serv
              </span>
              <button
                type="button"
                onClick={() => handleServingsChange(1)}
                style={{ width: 26, height: 26, borderRadius: 6, border: 'none', background: '#ffffff', cursor: 'pointer', fontWeight: 800 }}
              >
                +
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recipe.ingredients &&
              recipe.ingredients.map((ing, idx) => {
                const isChecked = checkedIngredients[idx];

                // Dynamically scale amount if numeric
                let displayAmount = ing.amount;
                const parsedNum = parseFloat(ing.amount);
                if (!isNaN(parsedNum) && servingsMultiplier !== 1) {
                  const scaled = parsedNum * servingsMultiplier;
                  displayAmount = Number.isInteger(scaled) ? scaled : scaled.toFixed(1);
                }

                return (
                  <div
                    key={idx}
                    onClick={() => toggleIngredientCheck(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: isChecked ? '#f8fafc' : '#ffffff',
                      border: `1px solid ${isChecked ? '#cbd5e1' : '#f1f5f9'}`,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ color: isChecked ? '#10b981' : '#94a3b8' }}>
                        {isChecked ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </div>
                      <span
                        style={{
                          fontSize: '0.92rem',
                          fontWeight: 500,
                          color: isChecked ? '#94a3b8' : '#0f172a',
                          textDecoration: isChecked ? 'line-through' : 'none',
                        }}
                      >
                        {ing.name}
                      </span>
                    </div>

                    <span className="badge badge-amber" style={{ fontSize: '0.78rem' }}>
                      {displayAmount} {ing.unit}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Instructions Column */}
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>Step-by-Step Instructions</h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 20 }}>
            Follow each cooking step carefully for best results
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {stepsList.map((st, idx) => {
              const isCompleted = completedSteps[idx];
              const stepNumber = st.stepNumber || idx + 1;
              const instructionText = st.instruction || st;

              return (
                <div
                  key={idx}
                  onClick={() => toggleStepComplete(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                    padding: 16,
                    borderRadius: 14,
                    background: isCompleted ? '#f0fdf4' : '#ffffff',
                    border: `1px solid ${isCompleted ? '#86efac' : '#e2e8f0'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: isCompleted ? '#16a34a' : '#ffedd5',
                      color: isCompleted ? '#ffffff' : '#ea580c',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isCompleted ? <CheckCircle2 size={18} /> : stepNumber}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: isCompleted ? '#166534' : '#0f172a' }}>
                      Step {stepNumber}
                    </div>
                    <p style={{ color: isCompleted ? '#475569' : '#334155', lineHeight: 1.6, fontSize: '0.95rem' }}>
                      {instructionText}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ratings & Comments Section (Calculated via Mongoose Aggregation Pipeline) */}
      <section className="card" style={{ padding: 32, marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <MessageSquare size={24} style={{ color: '#ea580c' }} />
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Reviews & Comments</h3>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Average Rating: <strong>{recipe.averageRating > 0 ? recipe.averageRating.toFixed(1) : 'No ratings yet'}</strong> (calculated via MongoDB aggregation pipeline)
            </span>
          </div>
        </div>

        {/* Add review form */}
        <form
          onSubmit={handleReviewSubmit}
          style={{
            background: '#f8fafc',
            borderRadius: 16,
            padding: 20,
            border: '1px solid #e2e8f0',
            marginBottom: 28,
          }}
        >
          <h4 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 12 }}>Leave a Review & Rating</h4>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <span style={{ fontWeight: 600, fontSize: '0.88rem', color: '#475569' }}>Your Rating:</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                >
                  <Star
                    size={24}
                    fill={star <= newRating ? '#f59e0b' : 'none'}
                    color={star <= newRating ? '#f59e0b' : '#cbd5e1'}
                  />
                </button>
              ))}
            </div>
            <span style={{ fontWeight: 700, color: '#f59e0b', marginLeft: 8 }}>{newRating} / 5</span>
          </div>

          <div className="form-group">
            <textarea
              className="form-textarea"
              rows="3"
              placeholder="How did it taste? Share your cooking notes and tips..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submittingReview}>
            {submittingReview ? 'Submitting...' : 'Post Review'}
          </button>
        </form>

        {/* Comments List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {comments.length === 0 ? (
            <p style={{ color: '#64748b', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
              Be the first to rate and review this recipe!
            </p>
          ) : (
            comments.map((comm) => (
              <div
                key={comm._id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img
                      src={comm.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                      alt={comm.userName}
                      style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{comm.userName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {comm.createdAt ? new Date(comm.createdAt).toLocaleDateString() : 'Recently'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        fill={star <= comm.rating ? '#f59e0b' : 'none'}
                        color={star <= comm.rating ? '#f59e0b' : '#cbd5e1'}
                      />
                    ))}
                  </div>
                </div>

                <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: 1.5 }}>
                  {comm.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Modals */}
      {showPlannerModal && (
        <MealSlotModal
          recipe={recipe}
          onClose={() => setShowPlannerModal(false)}
          onSuccess={() => alert('Recipe added to your weekly meal plan!')}
        />
      )}

      {showReportModal && (
        <ReportModal
          recipe={recipe}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}
