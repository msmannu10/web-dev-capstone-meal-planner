import React from 'react';
import { ChefHat, Heart, Shield, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', marginTop: 'auto' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 20px 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 32,
            marginBottom: 32,
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ea580c', fontWeight: 800, fontSize: '1.25rem', marginBottom: 12 }}>
              <ChefHat size={28} />
              <span>RecipeHub</span>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 16 }}>
              Your ultimate culinary companion. Share inspiring recipes, bookmark favourites, and plan weekly meals with automated grocery lists.
            </p>
            <div style={{ display: 'flex', gap: 8, fontSize: '0.8rem', color: '#64748b' }}>
              <span className="badge badge-amber">Express</span>
              <span className="badge badge-green">MongoDB</span>
              <span className="badge badge-blue">React</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 14, color: '#0f172a' }}>Explore Recipes</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', color: '#64748b' }}>
              <Link to="/?category=Breakfast">Breakfast & Brunch</Link>
              <Link to="/?category=Lunch">Wholesome Lunches</Link>
              <Link to="/?category=Dinner">Quick Dinners</Link>
              <Link to="/?category=Dessert">Artisan Desserts</Link>
              <Link to="/?category=Salad">Fresh Salads</Link>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 14, color: '#0f172a' }}>Platform Features</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', color: '#64748b' }}>
              <Link to="/meal-planner">Weekly Meal Planner</Link>
              <Link to="/my-recipes">Saved Favourites</Link>
              <Link to="/create-recipe">Share Your Recipe</Link>
              <Link to="/admin">Admin Moderation</Link>
            </div>
          </div>

          {/* MongoDB Info Box */}
          <div style={{ background: '#f8fafc', padding: 18, borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 8, color: '#0f766e', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} />
              Fullstack Architecture
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.5, marginBottom: 10 }}>
              Connected with Mongoose, Express, JWT auth & Bcrypt. Seamlessly syncs with your local MongoDB installation.
            </p>
            <div style={{ fontSize: '0.78rem', color: '#475569', background: '#ffffff', padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}>
              <code>mongodb://127.0.0.1:27017/recipe_hub</code>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 20,
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.84rem',
            color: '#94a3b8',
          }}
        >
          <div>© {new Date().getFullYear()} RecipeHub. Crafted for food lovers and meal planners.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>Built with MERN Stack</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
