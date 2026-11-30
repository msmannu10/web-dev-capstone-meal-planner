import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ChefHat, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Beverage', 'Salad', 'Soup'];
const CUISINES = ['Italian', 'Mexican', 'Asian', 'Indian', 'Mediterranean', 'American', 'French', 'Thai', 'Middle Eastern', 'International'];

export default function CreateRecipe() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Dinner');
  const [cuisine, setCuisine] = useState('Italian');
  const [prepTime, setPrepTime] = useState(15);
  const [cookTime, setCookTime] = useState(25);
  const [servings, setServings] = useState(4);
  const [difficulty, setDifficulty] = useState('Easy');
  const [imageUrl, setImageUrl] = useState('');
  const [calories, setCalories] = useState(400);
  const [tagsInput, setTagsInput] = useState('');

  // Dynamic ingredients list
  const [ingredients, setIngredients] = useState([
    { name: '', amount: '', unit: '' },
    { name: '', amount: '', unit: '' },
    { name: '', amount: '', unit: '' },
  ]);

  // Dynamic steps list
  const [steps, setSteps] = useState([
    { stepNumber: 1, instruction: '' },
    { stepNumber: 2, instruction: '' },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Ingredient helpers
  const handleIngredientChange = (idx, field, value) => {
    const updated = [...ingredients];
    updated[idx][field] = value;
    setIngredients(updated);
  };

  const addIngredientRow = () => {
    setIngredients([...ingredients, { name: '', amount: '', unit: '' }]);
  };

  const removeIngredientRow = (idx) => {
    if (ingredients.length <= 1) return;
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  // Step helpers
  const handleStepChange = (idx, value) => {
    const updated = [...steps];
    updated[idx].instruction = value;
    setSteps(updated);
  };

  const addStepRow = () => {
    setSteps([...steps, { stepNumber: steps.length + 1, instruction: '' }]);
  };

  const removeStepRow = (idx) => {
    if (steps.length <= 1) return;
    const filtered = steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, stepNumber: i + 1 }));
    setSteps(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    const validIngredients = ingredients.filter((i) => i.name.trim() && i.amount.trim());
    if (validIngredients.length === 0) {
      setError('Please provide at least one ingredient with a name and amount.');
      return;
    }

    const validSteps = steps.filter((s) => s.instruction.trim());
    if (validSteps.length === 0) {
      setError('Please provide at least one step instruction.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      setSubmitting(true);
      const res = await apiFetch('/recipes', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          category,
          cuisine,
          prepTime: Number(prepTime),
          cookTime: Number(cookTime),
          servings: Number(servings),
          difficulty,
          imageUrl: imageUrl.trim() || undefined,
          calories: Number(calories) || 0,
          tags,
          ingredients: validIngredients,
          steps: validSteps,
        }),
      });

      if (res.success && res.data) {
        alert('Recipe published successfully!');
        navigate(`/recipe/${res.data._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to create recipe');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Please log in to create and share recipes</h2>
        <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: 16 }}>
          Log In
        </button>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ maxWidth: 860 }}>
      <button
        onClick={() => navigate(-1)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, marginBottom: 20 }}
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="card" style={{ padding: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, borderBottom: '1px solid #e2e8f0', paddingBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChefHat size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Share Your Recipe</h1>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Publish your delicious culinary creations for the RecipeHub community
            </p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.9rem', marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Title & Description */}
          <div className="form-group">
            <label className="form-label">Recipe Title</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Creamy Tuscan Garlic Butter Salmon"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Brief Description / Story</label>
            <textarea
              className="form-textarea"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell others what makes this dish so special..."
              required
            />
          </div>

          {/* Category, Cuisine, Difficulty */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Meal Category</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Cuisine Type</label>
              <select className="form-select" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
                {CUISINES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Skill Difficulty</label>
              <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Times & Servings */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Prep (min)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cook (min)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Servings</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Calories</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
            </div>
          </div>

          {/* Image URL & Tags */}
          <div className="form-group">
            <label className="form-label">Food Image URL (Unsplash or any direct image link)</label>
            <input
              type="url"
              className="form-input"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. Pasta, Italian, Quick, Seafood"
            />
          </div>

          {/* Dynamic Ingredients Section */}
          <div style={{ marginTop: 28, marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Ingredients List</h3>
              <button type="button" onClick={addIngredientRow} className="btn btn-secondary btn-sm">
                <Plus size={14} />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ingredients.map((ing, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 40px', gap: 10, alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ingredient (e.g. Olive oil)"
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(idx, 'name', e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Amount (e.g. 2)"
                    value={ing.amount}
                    onChange={(e) => handleIngredientChange(idx, 'amount', e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Unit (tbsp, g, cup)"
                    value={ing.unit}
                    onChange={(e) => handleIngredientChange(idx, 'unit', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(idx)}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Steps Section */}
          <div style={{ marginTop: 28, marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Preparation & Cooking Steps</h3>
              <button type="button" onClick={addStepRow} className="btn btn-secondary btn-sm">
                <Plus size={14} />
                <span>Add Step</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {steps.map((st, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: '#ffedd5',
                      color: '#ea580c',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 6,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <textarea
                    className="form-textarea"
                    rows="2"
                    placeholder={`Describe Step ${idx + 1}...`}
                    value={st.instruction}
                    onChange={(e) => handleStepChange(idx, e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeStepRow(idx)}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', marginTop: 10 }}
                    title="Remove step"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
