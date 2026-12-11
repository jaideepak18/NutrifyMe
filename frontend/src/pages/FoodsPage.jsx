import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { foodApi } from '../api/client';
import FoodDetailModal from '../components/FoodDetailModal';
import {
  MEAL_TYPES,
  buildImageUrl,
  formatJournalDate,
  getTodayIsoDate,
  roundMetric,
} from '../utils/nutrition';
import './FoodsPage.css';

export default function FoodsPage() {
  const [searchParams] = useSearchParams();
  const mealParam = searchParams.get('meal');
  const dateParam = searchParams.get('date');

  const activeMeal = MEAL_TYPES.includes(mealParam) ? mealParam : 'Breakfast';
  const activeDate = dateParam || getTodayIsoDate();

  const [allFoods, setAllFoods] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDiet, setSelectedDiet] = useState('All');

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [toast, setToast] = useState('');

  // Load initial food catalog from MongoDB
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    foodApi
      .getAllFoods(controller.signal)
      .then((data) => {
        setAllFoods(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load the food catalog.');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  // Backend search using GET /api/foods/foods/:name
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    const timer = setTimeout(() => {
      foodApi
        .searchFoods(trimmed, controller.signal)
        .then((data) => {
          setSearchResults(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setError(err.message || 'Search failed. Please try again.');
        })
        .finally(() => {
          setSearching(false);
        });
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  // Derive categories strictly from the actual food dataset
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(allFoods.map((f) => f.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['All', ...unique];
  }, [allFoods]);

  const displayedFoods = useMemo(() => {
    const source = searchResults !== null ? searchResults : allFoods;
    return source.filter((food) => {
      const catMatch = selectedCategory === 'All' || food.category === selectedCategory;
      const dietMatch = selectedDiet === 'All' || food.foodType === selectedDiet;
      return catMatch && dietMatch;
    });
  }, [allFoods, searchResults, selectedCategory, selectedDiet]);

  const dateMeta = formatJournalDate(activeDate);

  return (
    <main className="foods-page">
      <div className="container">
        {mealParam && (
          <div className="logging-context-bar">
            <span>
              Adding to <strong>{activeMeal}</strong> · {dateMeta.label} ({dateMeta.full})
            </span>
            <Link
              to={`/dashboard?date=${encodeURIComponent(activeDate)}`}
              className="context-back-link"
            >
              Return to journal →
            </Link>
          </div>
        )}

        {/* Editorial Header */}
        <section className="foods-header">
          <div className="foods-header-copy">
            <span className="eyebrow">Food &amp; Nutrient Gallery</span>
            <h1>Explore whole foods &amp; meals.</h1>
            <p>
              Browse verified nutritional profiles from the Nutrify dataset. Select any item
              to adjust serving quantities and add it to your daily journal.
            </p>
          </div>

          <div className="foods-search-box">
            <label htmlFor="food-search-input" className="sr-only">
              Search foods by name
            </label>
            <input
              id="food-search-input"
              type="search"
              className="foods-search-input"
              placeholder="Search foods by name (e.g. Banana, Paneer, Oats)…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searching && <span className="search-spinner spinner spinner-sm" aria-hidden="true" />}
          </div>
        </section>

        {/* Filters */}
        <section className="foods-filters" aria-label="Filter foods">
          <div className="category-pills" role="tablist" aria-label="Food categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`category-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="diet-pills" role="group" aria-label="Dietary type filter">
            {['All', 'Vegetarian', 'Non-Vegetarian'].map((diet) => (
              <button
                key={diet}
                type="button"
                className={`diet-pill ${selectedDiet === diet ? 'is-active' : ''}`}
                onClick={() => setSelectedDiet(diet)}
              >
                {diet}
              </button>
            ))}
          </div>
        </section>

        {toast && (
          <div className="foods-toast alert alert-success" role="status">
            <span>{toast}</span>
            <Link to={`/dashboard?date=${encodeURIComponent(activeDate)}`} className="toast-link">
              View in journal →
            </Link>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="page-loader">
            <div className="spinner" aria-hidden="true" />
            <span>Loading food gallery…</span>
          </div>
        ) : displayedFoods.length === 0 ? (
          <div className="foods-empty">
            <h2>No matching foods found</h2>
            <p>
              {searchQuery
                ? `Nothing matched "${searchQuery}" under the selected filters.`
                : 'Try choosing a different category or dietary filter.'}
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedDiet('All');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="foods-count tabular">
              Showing {displayedFoods.length}{' '}
              {displayedFoods.length === 1 ? 'item' : 'items'}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </div>

            <div className="foods-grid">
              {displayedFoods.map((food) => (
                <article key={food._id} className="food-card">
                  <button
                    type="button"
                    className="food-card-trigger"
                    onClick={() => setSelectedFood(food)}
                  >
                    <div className="food-card-media">
                      <img
                        src={buildImageUrl(food.image, 600)}
                        alt={food.name}
                        loading="lazy"
                      />
                      <span
                        className={`food-diet-tag ${
                          food.foodType === 'Vegetarian' ? 'is-veg' : 'is-nonveg'
                        }`}
                      >
                        <i aria-hidden="true" />
                        {food.foodType === 'Vegetarian' ? 'Veg' : 'Non-Veg'}
                      </span>
                    </div>

                    <div className="food-card-body">
                      <div className="food-card-meta">
                        <span className="food-category">{food.category}</span>
                        <span className="food-serving tabular">
                          {food.servingSize} {food.servingUnit}
                        </span>
                      </div>

                      <h3 className="food-card-title">{food.name}</h3>

                      <div className="food-card-footer tabular">
                        <strong className="food-calories">{food.calories} kcal</strong>
                        <span className="food-macros">
                          P {roundMetric(food.protein, 1)}g · C {roundMetric(food.carbs, 1)}g · F{' '}
                          {roundMetric(food.fats, 1)}g
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {selectedFood && (
        <FoodDetailModal
          food={selectedFood}
          initialMeal={activeMeal}
          initialDate={activeDate}
          onClose={() => setSelectedFood(null)}
          onAdded={(_, mealType) => {
            setToast(`Added ${selectedFood.name} to ${mealType}.`);
          }}
        />
      )}
    </main>
  );
}
