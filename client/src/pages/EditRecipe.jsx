import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ChefHat, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Beverage', 'Salad', 'Soup'];
const CUISINES = ['Italian', 'Mexican', 'Asian', 'Indian', 'Mediterranean', 'American', 'French', 'Thai', 'Middle Eastern', 'International'];

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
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
  const [ingredients, setIngredients] = useState([]);
  const [steps, setSteps] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const res = await apiFetch(`/recipes/${id}`);
        if (res.success && res.data) {
          const r = res.data;
          setTitle(r.title || '');
          setDescription(r.description || '');
          setCategory(r.category || 'Dinner');
          setCuisine(r.cuisine || 'International');
          setPrepTime(r.prepTime || 15);
          setCookTime(r.cookTime || 25);
          setServings(r.servings || 4);
          setDifficulty(r.difficulty || 'Easy');
          setImageUrl(r.imageUrl || '');
          setCalories(r.calories || 0);
          setTagsInput(r.tags ? r.tags.join(', ') : '');
          setIngredients(r.ingredients || [{ name: '', amount: '', unit: '' }]);

          const rawSteps = r.steps || r.instructions || [];
          setSteps(
            rawSteps.map((s, idx) => ({
              stepNumber: s.stepNumber || idx + 1,
              instruction: s.instruction || s,
            }))
          );
        }
      } catch (err) {
        setError(err.message || 'Error loading recipe');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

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

    const validIngredients = ingredients.filter((i) => i.name.trim() && i.amount.trim());
    const validSteps = steps.filter((s) => s.instruction.trim());

    if (validIngredients.length === 0 || validSteps.length === 0) {
      setError('Please provide at least one valid ingredient and step.');
      return;
    }

    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);

    try {
      setSubmitting(true);
      const res = await apiFetch(`/recipes/${id}`, {
        method: 'PUT',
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

      if (res.success) {
        alert('Recipe updated successfully!');
        navigate(`/recipe/${id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to update recipe');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '100px 0' }}>
        <ChefHat size={40} className="spinning" style={{ opacity: 0.5, marginBottom: 12 }} />
        <p>Loading recipe editor...</p>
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
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Edit Recipe</h1>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Update recipe details, instructions, or ingredients
            </p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.9rem', marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Recipe Title</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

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
              <label className="form-label">Difficulty</label>
              <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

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

          <div className="form-group">
            <label className="form-label">Food Image URL</label>
            <input
              type="url"
              className="form-input"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          {/* Dynamic Ingredients */}
          <div style={{ marginTop: 28, marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Ingredients</h3>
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
                    placeholder="Ingredient"
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(idx, 'name', e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Amount"
                    value={ing.amount}
                    onChange={(e) => handleIngredientChange(idx, 'amount', e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Unit"
                    value={ing.unit}
                    onChange={(e) => handleIngredientChange(idx, 'unit', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(idx)}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Steps */}
          <div style={{ marginTop: 28, marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Steps</h3>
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
                    value={st.instruction}
                    onChange={(e) => handleStepChange(idx, e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeStepRow(idx)}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', marginTop: 10 }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
