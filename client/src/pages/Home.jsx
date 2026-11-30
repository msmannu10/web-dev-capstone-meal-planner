import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Sparkles, ChefHat, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { apiFetch } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import MealSlotModal from '../components/MealSlotModal';
import MongoStatusBanner from '../components/MongoStatusBanner';

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Salad', 'Soup'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Most Popular', value: 'popular' },
  { label: 'Quickest to Cook', value: 'quickest' },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'All';

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Meal slot modal state
  const [selectedRecipeForPlanner, setSelectedRecipeForPlanner] = useState(null);

  // MongoDB status
  const [dbStatus, setDbStatus] = useState(null);

  // Fetch DB status once
  useEffect(() => {
    apiFetch('/status')
      .then((res) => {
        if (res.success && res.database) {
          setDbStatus(res.database);
        }
      })
      .catch(() => {});
  }, []);

  // Sync category param
  useEffect(() => {
    if (categoryParam !== selectedCategory) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Fetch recipes
  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 9,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        sort: selectedSort,
      });

      if (search.trim()) {
        params.append('search', search.trim());
      }

      const res = await apiFetch(`/recipes?${params.toString()}`);
      if (res.success) {
        setRecipes(res.data || []);
        setTotalPages(res.pages || 1);
        setTotalCount(res.total || 0);
      }
    } catch (err) {
      console.error('Error fetching recipes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [selectedCategory, selectedDifficulty, selectedSort, currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRecipes();
  };

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const handleLikeRecipe = async (id) => {
    try {
      const res = await apiFetch(`/recipes/${id}/like`, { method: 'POST' });
      if (res.success) {
        setRecipes((prev) =>
          prev.map((r) => {
            if (r._id === id) {
              const currentLikes = r.likes || [];
              const updatedLikes = res.liked
                ? [...currentLikes, 'temp']
                : currentLikes.slice(0, -1);
              return { ...r, likes: updatedLikes };
            }
            return r;
          })
        );
      }
    } catch (err) {
      alert(err.message || 'Please log in to like recipes');
    }
  };

  return (
    <div>
      {/* MongoDB Status Banner */}
      {dbStatus && <MongoStatusBanner status={dbStatus} />}

      <div className="main-content">
        {/* Hero Section */}
        <section
          style={{
            background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fef3c7 100%)',
            borderRadius: 24,
            padding: '48px 32px',
            marginBottom: 36,
            border: '1px solid #fed7aa',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ maxWidth: 680, position: 'relative', zIndex: 2 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                background: '#ffffff',
                borderRadius: 999,
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#ea580c',
                boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                marginBottom: 16,
              }}
            >
              <Sparkles size={16} />
              <span>Explore Over Hundreds of Tested Chef Recipes</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.8rem',
                fontWeight: 700,
                lineHeight: 1.18,
                color: '#0f172a',
                marginBottom: 16,
              }}
            >
              Discover, Cook & Plan Your Weekly Meals with Ease.
            </h1>

            <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
              Join a vibrant community of home cooks. Share culinary secrets, save your favourites, and organise your week with smart meal schedules and automated grocery lists.
            </p>

            {/* Quick Search Input */}
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10, maxWidth: 540 }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Search
                  size={18}
                  style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 42, height: 48, borderRadius: 12, fontSize: '0.95rem' }}
                  placeholder="Search recipes, ingredients (e.g. Avocado, Pasta, Basil)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '0 24px', height: 48, borderRadius: 12 }}>
                Search
              </button>
            </form>
          </div>
        </section>

        {/* Category Pills Filter */}
        <section style={{ marginBottom: 28 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              overflowX: 'auto',
              paddingBottom: 8,
            }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: `1px solid ${selectedCategory === cat ? '#ea580c' : '#e2e8f0'}`,
                  background: selectedCategory === cat ? '#ea580c' : '#ffffff',
                  color: selectedCategory === cat ? '#ffffff' : '#475569',
                  boxShadow: selectedCategory === cat ? '0 4px 10px rgba(234, 88, 12, 0.25)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Filters and Sort Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 24,
            paddingBottom: 16,
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
              {selectedCategory === 'All' ? 'All Recipes' : `${selectedCategory} Recipes`}
            </h2>
            <span className="badge badge-amber" style={{ fontSize: '0.8rem' }}>
              {totalCount} Found
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {/* Difficulty Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Difficulty:</span>
              <select
                className="form-select"
                style={{ padding: '6px 10px', fontSize: '0.85rem', width: 'auto' }}
                value={selectedDifficulty}
                onChange={(e) => {
                  setSelectedDifficulty(e.target.value);
                  setCurrentPage(1);
                }}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
              <ArrowUpDown size={15} style={{ color: '#64748b' }} />
              <select
                className="form-select"
                style={{ padding: '6px 10px', fontSize: '0.85rem', width: 'auto' }}
                value={selectedSort}
                onChange={(e) => {
                  setSelectedSort(e.target.value);
                  setCurrentPage(1);
                }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Recipes Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <ChefHat size={40} className="spinning" style={{ opacity: 0.5, marginBottom: 12 }} />
            <p style={{ fontWeight: 600 }}>Loading scrumptious recipes...</p>
          </div>
        ) : recipes.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: '#ffffff',
              borderRadius: 16,
              border: '1px solid #e2e8f0',
            }}
          >
            <ChefHat size={48} style={{ color: '#ea580c', opacity: 0.4, marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 6 }}>No recipes matched your search</h3>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: 20 }}>
              Try searching with another keyword or resetting the category filter.
            </p>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedDifficulty('All');
                setCurrentPage(1);
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="recipes-grid">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe._id}
                recipe={recipe}
                onOpenMealSlot={(r) => setSelectedRecipeForPlanner(r)}
                onLike={handleLikeRecipe}
              />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    border: `1px solid ${currentPage === p ? '#ea580c' : '#e2e8f0'}`,
                    background: currentPage === p ? '#ea580c' : '#ffffff',
                    color: currentPage === p ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {p}
                </button>
              );
            })}

            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            >
              Next
            </button>
          </div>
        )}

        {/* Add to Meal Planner Modal */}
        {selectedRecipeForPlanner && (
          <MealSlotModal
            recipe={selectedRecipeForPlanner}
            onClose={() => setSelectedRecipeForPlanner(null)}
            onSuccess={() => alert('Recipe added to your weekly meal plan!')}
          />
        )}
      </div>
    </div>
  );
}
