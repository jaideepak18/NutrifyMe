import { useEffect, useState } from 'react';
import { trackApi } from '../api/client';
import {
  MEAL_TYPES,
  buildImageUrl,
  calculateFoodForQuantity,
  getTodayIsoDate,
  roundMetric,
} from '../utils/nutrition';
import './FoodDetailModal.css';

export default function FoodDetailModal({
  food,
  initialMeal = 'Breakfast',
  initialDate = getTodayIsoDate(),
  initialQuantity = null,
  onClose,
  onAdded,
}) {
  const baseServing = Number(food?.servingSize) > 0 ? Number(food.servingSize) : 100;
  const unit = food?.servingUnit || 'g';

  const [quantity, setQuantity] = useState(() =>
    initialQuantity ? String(initialQuantity) : String(baseServing)
  );
  const [mealType, setMealType] = useState(
    MEAL_TYPES.includes(initialMeal) ? initialMeal : 'Breakfast'
  );
  const [date, setDate] = useState(initialDate || getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setQuantity(initialQuantity ? String(initialQuantity) : String(baseServing));
    setMealType(MEAL_TYPES.includes(initialMeal) ? initialMeal : 'Breakfast');
    setDate(initialDate || getTodayIsoDate());
    setError('');
    setSuccess('');
    setImgError(false);
  }, [food?._id, baseServing, initialMeal, initialDate, initialQuantity]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!food) return null;

  const numericQty = Number(quantity);
  const validQty = Number.isFinite(numericQty) && numericQty > 0 ? numericQty : 0;
  const scaled = calculateFoodForQuantity(food, validQty);

  const handleAddToMeal = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validQty) {
      setError(`Please enter a valid quantity in ${unit}.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await trackApi.addFoodTrack({
        foodId: food._id,
        quantity: validQty,
        mealType,
        date,
      });
      setSuccess(`Added ${food.name} (${validQty} ${unit}) to ${mealType}.`);
      if (onAdded) {
        onAdded(res?.track, mealType, date);
      }
    } catch (err) {
      setError(err.message || 'Unable to log food entry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const nutrientRows = [
    { label: 'Calories', value: `${Math.round(scaled.calories)}`, unit: 'kcal', emphasis: true },
    { label: 'Protein', value: `${roundMetric(scaled.protein, 1)}`, unit: 'g' },
    { label: 'Carbohydrates', value: `${roundMetric(scaled.carbs, 1)}`, unit: 'g' },
    { label: 'Fats', value: `${roundMetric(scaled.fats, 1)}`, unit: 'g' },
    { label: 'Fibre', value: `${roundMetric(scaled.fiber, 1)}`, unit: 'g' },
    { label: 'Sugar', value: `${roundMetric(scaled.sugar, 1)}`, unit: 'g' },
    { label: 'Saturated fat', value: `${roundMetric(scaled.saturatedFat, 2)}`, unit: 'g' },
    { label: 'Cholesterol', value: `${roundMetric(scaled.cholesterol, 1)}`, unit: 'mg' },
    { label: 'Sodium', value: `${roundMetric(scaled.sodium, 1)}`, unit: 'mg' },
    { label: 'Potassium', value: `${roundMetric(scaled.potassium, 1)}`, unit: 'mg' },
    { label: 'Vitamin C', value: `${roundMetric(scaled.vitaminC, 1)}`, unit: 'mg' },
    { label: 'Calcium', value: `${roundMetric(scaled.calcium, 1)}`, unit: 'mg' },
    { label: 'Iron', value: `${roundMetric(scaled.iron, 2)}`, unit: 'mg' },
  ];

  const multipliers = [0.5, 1, 1.5, 2];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="food-detail-sheet">
        <button
          type="button"
          className="sheet-close"
          onClick={onClose}
          aria-label="Close food details"
        >
          ✕
        </button>

        <div className="sheet-grid">
          <div className="sheet-media-col">
            <div className="sheet-image-frame">
              {!imgError && food.image ? (
                <img
                  src={buildImageUrl(food.image, 800)}
                  alt={food.name}
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="sheet-image-fallback">
                  <span>{food.name}</span>
                </div>
              )}
            </div>

            <div className="sheet-meta-badges">
              <span className="meta-pill">{food.category}</span>
              <span
                className={`meta-pill ${
                  food.foodType === 'Vegetarian' ? 'meta-veg' : 'meta-nonveg'
                }`}
              >
                <span className="diet-dot" aria-hidden="true" />
                {food.foodType}
              </span>
              <span className="meta-pill tabular">
                Base serving: {baseServing} {unit}
              </span>
            </div>

            <form className="sheet-log-form" onSubmit={handleAddToMeal}>
              <h3>Add to your food log</h3>

              <div className="field">
                <label className="field-label" htmlFor="detail-qty">
                  Quantity consumed ({unit})
                </label>
                <div className="qty-row">
                  <input
                    id="detail-qty"
                    type="number"
                    min="1"
                    step="any"
                    className="input tabular"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                  <span className="qty-unit">{unit}</span>
                </div>
                <div className="multiplier-row" role="group" aria-label="Quick serving presets">
                  {multipliers.map((mult) => {
                    const preset = roundMetric(baseServing * mult, 1);
                    const isActive = Number(quantity) === preset;
                    return (
                      <button
                        key={mult}
                        type="button"
                        className={`mult-chip tabular ${isActive ? 'is-active' : ''}`}
                        onClick={() => setQuantity(String(preset))}
                      >
                        {mult}× ({preset}
                        {unit})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sheet-form-row">
                <div className="field">
                  <label className="field-label" htmlFor="detail-meal">
                    Meal category
                  </label>
                  <select
                    id="detail-meal"
                    className="input"
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                  >
                    {MEAL_TYPES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="detail-date">
                    Log date
                  </label>
                  <input
                    id="detail-date"
                    type="date"
                    className="input tabular"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success" role="status">
                  {success}
                </div>
              )}

              <button type="submit" className="btn btn-primary sheet-submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    Saving to {mealType}…
                  </>
                ) : (
                  `Add to ${mealType} · ${Math.round(scaled.calories)} kcal`
                )}
              </button>
            </form>
          </div>

          <div className="sheet-nutrition-col">
            <div className="sheet-header">
              <span className="eyebrow">Nutritional Profile</span>
              <h2 id="food-detail-title">{food.name}</h2>
              <p className="sheet-serving-note tabular">
                Calculated for{' '}
                <strong>
                  {validQty || 0} {unit}
                </strong>{' '}
                (stored reference: {baseServing} {unit})
              </p>
            </div>

            <div className="macro-trio tabular">
              <div className="macro-trio-cell">
                <span>Protein</span>
                <strong>{roundMetric(scaled.protein, 1)} g</strong>
              </div>
              <div className="macro-trio-cell">
                <span>Carbs</span>
                <strong>{roundMetric(scaled.carbs, 1)} g</strong>
              </div>
              <div className="macro-trio-cell">
                <span>Fats</span>
                <strong>{roundMetric(scaled.fats, 1)} g</strong>
              </div>
            </div>

            <div className="nutrition-table" aria-label="Full nutrition values">
              {nutrientRows.map((row) => (
                <div
                  key={row.label}
                  className={`nutrition-row ${row.emphasis ? 'is-emphasis' : ''}`}
                >
                  <span className="nutrition-name">{row.label}</span>
                  <span className="nutrition-value tabular">
                    {row.value} <small>{row.unit}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
