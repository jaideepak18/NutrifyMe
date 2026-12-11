import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { trackApi } from '../api/client';
import FoodDetailModal from '../components/FoodDetailModal';
import { useAuth } from '../context/AuthContext';
import {
  MEAL_TYPES,
  buildImageUrl,
  calculateBMI,
  formatJournalDate,
  getTimeGreeting,
  getTodayIsoDate,
  roundMetric,
  shiftIsoDate,
  summarizeTracks,
} from '../utils/nutrition';
import './DashboardPage.css';

const MEAL_DESCRIPTIONS = {
  Breakfast: 'Morning fuel & first nourishment',
  Lunch: 'Midday energy & balance',
  Dinner: 'Evening meal & restoration',
  Snacks: 'Light bites between meals',
};

export default function DashboardPage() {
  const { user, updateCalorieGoal } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialDate = searchParams.get('date') || getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const [tracks, setTracks] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [trackError, setTrackError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  // Calorie goal editor state
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(() => String(user?.dailyCalorieGoal ?? 2000));
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalFeedback, setGoalFeedback] = useState({ type: '', text: '' });

  // Food inspection modal
  const [inspectFood, setInspectFood] = useState(null);
  const [inspectContext, setInspectContext] = useState({ meal: 'Breakfast', qty: null });

  useEffect(() => {
    setGoalInput(String(user?.dailyCalorieGoal ?? 2000));
  }, [user?.dailyCalorieGoal]);

  const handleDateChange = (nextDate) => {
    if (!nextDate) return;
    setSelectedDate(nextDate);
    if (nextDate === getTodayIsoDate()) {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ date: nextDate }, { replace: true });
    }
  };

  const fetchDailyTracks = useCallback(
    async (signal) => {
      if (!user?.id) return;
      setLoadingTracks(true);
      setTrackError('');
      try {
        const data = await trackApi.getTracksByDate(selectedDate, user.id, signal);
        setTracks(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setTrackError(err.message || 'Unable to load your food log for this date.');
      } finally {
        setLoadingTracks(false);
      }
    },
    [selectedDate, user?.id]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchDailyTracks(controller.signal);
    return () => controller.abort();
  }, [fetchDailyTracks]);

  const handleGoalSave = async (e) => {
    e.preventDefault();
    setGoalFeedback({ type: '', text: '' });
    const numeric = Number(goalInput);
    if (!Number.isFinite(numeric) || numeric < 500 || numeric > 10000) {
      setGoalFeedback({
        type: 'error',
        text: 'Please enter a daily target between 500 and 10,000 kcal.',
      });
      return;
    }

    setSavingGoal(true);
    try {
      await updateCalorieGoal(Math.round(numeric));
      setEditingGoal(false);
      setGoalFeedback({ type: 'success', text: 'Daily calorie target updated.' });
    } catch (err) {
      setGoalFeedback({
        type: 'error',
        text: err.message || 'Could not save daily calorie goal.',
      });
    } finally {
      setSavingGoal(false);
    }
  };

  const handleRemoveTrack = async (trackId) => {
    setRemovingId(trackId);
    setTrackError('');
    try {
      await trackApi.deleteFoodTrack(trackId);
      setTracks((prev) => prev.filter((item) => item._id !== trackId));
    } catch (err) {
      setTrackError(err.message || 'Unable to remove entry.');
    } finally {
      setRemovingId(null);
    }
  };

  const summary = useMemo(() => summarizeTracks(tracks), [tracks]);
  const bmi = useMemo(() => calculateBMI(user?.weight, user?.height), [user?.weight, user?.height]);

  const calorieGoal = Number(user?.dailyCalorieGoal) || 2000;
  const consumedCalories = Math.round(summary.totals.calories);
  const remainingCalories = calorieGoal - consumedCalories;
  const rawPct = calorieGoal > 0 ? (consumedCalories / calorieGoal) * 100 : 0;
  const progressPct = Math.min(100, Math.max(0, Math.round(rawPct)));

  // SVG Ring metrics
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progressPct / 100) * ringCircumference;

  const dateMeta = formatJournalDate(selectedDate);
  const isToday = selectedDate === getTodayIsoDate();
  const firstName = user?.name?.split(' ')[0] || 'there';

  // Macro calorie distribution for proportional bar
  const proteinCals = summary.totals.protein * 4;
  const carbCals = summary.totals.carbs * 4;
  const fatCals = summary.totals.fats * 9;
  const macroCalSum = proteinCals + carbCals + fatCals;
  const proteinShare = macroCalSum > 0 ? Math.round((proteinCals / macroCalSum) * 100) : 0;
  const carbShare = macroCalSum > 0 ? Math.round((carbCals / macroCalSum) * 100) : 0;
  const fatShare = macroCalSum > 0 ? Math.max(0, 100 - proteinShare - carbShare) : 0;

  return (
    <main className="dashboard">
      <div className="container">
        {/* Journal Header */}
        <section className="journal-header">
          <div className="journal-greeting">
            <span className="eyebrow">Personal Nutrition Journal</span>
            <h1>
              {getTimeGreeting()}, {firstName}.
            </h1>
            <p className="journal-date-subtitle">
              <strong>{dateMeta.label}</strong> · {dateMeta.full}
            </p>
          </div>

          <div className="journal-controls">
            <div className="date-nav" role="group" aria-label="Select journal date">
              <button
                type="button"
                className="date-nav-btn"
                onClick={() => handleDateChange(shiftIsoDate(selectedDate, -1))}
                aria-label="Previous day"
              >
                ←
              </button>
              <input
                type="date"
                className="date-picker-input tabular"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                aria-label="Choose date"
              />
              <button
                type="button"
                className="date-nav-btn"
                onClick={() => handleDateChange(shiftIsoDate(selectedDate, 1))}
                aria-label="Next day"
              >
                →
              </button>
            </div>

            {!isToday && (
              <button
                type="button"
                className="btn btn-sage btn-sm"
                onClick={() => handleDateChange(getTodayIsoDate())}
              >
                Today
              </button>
            )}

            <Link
              to={`/foods?date=${encodeURIComponent(selectedDate)}`}
              className="btn btn-primary btn-sm"
            >
              + Log food
            </Link>
          </div>
        </section>

        {/* Top Editorial Grid: Calorie Focus + Nutrition Balance + BMI */}
        <section className="journal-overview">
          {/* Primary Focus: Daily Calorie Goal */}
          <div className="calorie-panel">
            <div className="calorie-panel-top">
              <div>
                <span className="eyebrow calorie-eyebrow">Daily Calorie Balance</span>
                <div className="calorie-headline tabular">
                  <span className="calorie-consumed">{consumedCalories.toLocaleString()}</span>
                  <span className="calorie-of">/ {calorieGoal.toLocaleString()} kcal</span>
                </div>
                <p className="calorie-remaining tabular">
                  {remainingCalories >= 0 ? (
                    <>
                      <strong>{remainingCalories.toLocaleString()} kcal</strong> remaining for{' '}
                      {dateMeta.label.toLowerCase()}
                    </>
                  ) : (
                    <>
                      <strong className="is-over">
                        {Math.abs(remainingCalories).toLocaleString()} kcal
                      </strong>{' '}
                      above daily target
                    </>
                  )}
                </p>
              </div>

              <div className="calorie-ring-wrap" aria-label={`${Math.round(rawPct)}% of calorie goal`}>
                <svg className="calorie-ring" viewBox="0 0 132 132">
                  <circle
                    className="calorie-ring-track"
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    strokeWidth="9"
                  />
                  <circle
                    className="calorie-ring-fill"
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    strokeWidth="9"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="calorie-ring-center tabular">
                  <strong>{Math.round(rawPct)}%</strong>
                  <span>of goal</span>
                </div>
              </div>
            </div>

            <div className="calorie-bar-row">
              <div className="calorie-bar" aria-hidden="true">
                <div className="calorie-bar-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="calorie-goal-footer">
              {!editingGoal ? (
                <div className="goal-display-row">
                  <span className="goal-caption">
                    Daily target set to{' '}
                    <strong className="tabular">{calorieGoal.toLocaleString()} kcal</strong>
                  </span>
                  <button
                    type="button"
                    className="goal-edit-btn"
                    onClick={() => {
                      setGoalFeedback({ type: '', text: '' });
                      setEditingGoal(true);
                    }}
                  >
                    Adjust target
                  </button>
                </div>
              ) : (
                <form className="goal-edit-form" onSubmit={handleGoalSave}>
                  <label className="sr-only" htmlFor="calorie-goal-input">
                    Daily calorie target
                  </label>
                  <input
                    id="calorie-goal-input"
                    type="number"
                    min="500"
                    max="10000"
                    step="10"
                    className="goal-input tabular"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                  />
                  <span className="goal-unit">kcal</span>
                  <button
                    type="submit"
                    className="btn btn-accent btn-sm"
                    disabled={savingGoal}
                  >
                    {savingGoal ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sage btn-sm"
                    onClick={() => {
                      setEditingGoal(false);
                      setGoalInput(String(calorieGoal));
                      setGoalFeedback({ type: '', text: '' });
                    }}
                  >
                    Cancel
                  </button>
                </form>
              )}

              {goalFeedback.text && (
                <p
                  className={`goal-feedback ${
                    goalFeedback.type === 'error' ? 'is-error' : 'is-success'
                  }`}
                  role="status"
                >
                  {goalFeedback.text}
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Daily Nutrition Summary + BMI */}
          <div className="overview-side">
            {/* Daily Nutrition Summary */}
            <div className="summary-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Daily Nutrition Summary</span>
                  <h2>Macronutrient balance</h2>
                </div>
                <span className="panel-total-tag tabular">{consumedCalories} kcal</span>
              </div>

              <div className="macro-proportion-bar" aria-label="Macronutrient calorie split">
                {macroCalSum > 0 ? (
                  <>
                    <div
                      className="macro-seg macro-seg-protein"
                      style={{ width: `${proteinShare}%` }}
                      title={`Protein ${proteinShare}%`}
                    />
                    <div
                      className="macro-seg macro-seg-carbs"
                      style={{ width: `${carbShare}%` }}
                      title={`Carbs ${carbShare}%`}
                    />
                    <div
                      className="macro-seg macro-seg-fats"
                      style={{ width: `${fatShare}%` }}
                      title={`Fats ${fatShare}%`}
                    />
                  </>
                ) : (
                  <div className="macro-seg macro-seg-empty" style={{ width: '100%' }} />
                )}
              </div>

              <div className="macro-grid tabular">
                <div className="macro-cell">
                  <span className="macro-label">
                    <i className="macro-dot dot-protein" aria-hidden="true" />
                    Protein
                  </span>
                  <strong>{roundMetric(summary.totals.protein, 1)} g</strong>
                  <small>{proteinShare}% of macros</small>
                </div>
                <div className="macro-cell">
                  <span className="macro-label">
                    <i className="macro-dot dot-carbs" aria-hidden="true" />
                    Carbohydrates
                  </span>
                  <strong>{roundMetric(summary.totals.carbs, 1)} g</strong>
                  <small>{carbShare}% of macros</small>
                </div>
                <div className="macro-cell">
                  <span className="macro-label">
                    <i className="macro-dot dot-fats" aria-hidden="true" />
                    Fats
                  </span>
                  <strong>{roundMetric(summary.totals.fats, 1)} g</strong>
                  <small>{fatShare}% of macros</small>
                </div>
              </div>

              <div className="secondary-nutrients tabular">
                <div>
                  <span>Dietary Fiber</span>
                  <strong>{roundMetric(summary.totals.fiber, 1)} g</strong>
                </div>
                <div>
                  <span>Total Sugar</span>
                  <strong>{roundMetric(summary.totals.sugar, 1)} g</strong>
                </div>
              </div>
            </div>

            {/* BMI Panel */}
            <div className="bmi-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Body Mass Index</span>
                  <h2>Profile BMI</h2>
                </div>
                {bmi && <span className={`bmi-badge tone-${bmi.tone}`}>{bmi.category}</span>}
              </div>

              {bmi ? (
                <>
                  <div className="bmi-readout tabular">
                    <strong>{bmi.value}</strong>
                    <span>
                      Based on {user.weight} kg &amp; {bmi.heightMeters} m
                    </span>
                  </div>

                  <div className="bmi-gauge" aria-label={`BMI ${bmi.value}, ${bmi.category}`}>
                    <div className="bmi-scale">
                      <span className="bmi-zone zone-under" style={{ width: '18.75%' }} />
                      <span className="bmi-zone zone-normal" style={{ width: '27.08%' }} />
                      <span className="bmi-zone zone-over" style={{ width: '20.83%' }} />
                      <span className="bmi-zone zone-obese" style={{ width: '33.34%' }} />
                      <span
                        className="bmi-marker"
                        style={{ left: `${bmi.positionPct}%` }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="bmi-scale-labels tabular">
                      <span>&lt;18.5</span>
                      <span>18.5–24.9</span>
                      <span>25–29.9</span>
                      <span>30+</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="bmi-missing">
                  Height and weight are needed in your profile to calculate BMI.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Daily Food Log */}
        <section className="food-log-section" aria-label="Daily food log">
          <div className="food-log-head">
            <div>
              <span className="eyebrow">Daily Food Log</span>
              <h2>Meals for {dateMeta.label}</h2>
            </div>
            <div className="food-log-total tabular">
              <span>Daily Total</span>
              <strong>{consumedCalories.toLocaleString()} kcal</strong>
            </div>
          </div>

          {trackError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
              {trackError}
            </div>
          )}

          {loadingTracks ? (
            <div className="log-loading">
              <div className="spinner" aria-hidden="true" />
              <span>Loading meals for {dateMeta.full}…</span>
            </div>
          ) : (
            <div className="meals-grid">
              {MEAL_TYPES.map((mealType) => {
                const entries = summary.byMeal[mealType] || [];
                const mealTotal = Math.round(summary.mealCalories[mealType] || 0);

                return (
                  <article key={mealType} className="meal-card">
                    <header className="meal-card-head">
                      <div>
                        <h3>{mealType}</h3>
                        <p>{MEAL_DESCRIPTIONS[mealType]}</p>
                      </div>
                      <div className="meal-card-right">
                        <span className="meal-kcal tabular">{mealTotal} kcal</span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            navigate(
                              `/foods?meal=${encodeURIComponent(mealType)}&date=${encodeURIComponent(
                                selectedDate
                              )}`
                            )
                          }
                        >
                          + Add food
                        </button>
                      </div>
                    </header>

                    {entries.length === 0 ? (
                      <div className="meal-empty">
                        <span>No foods logged for {mealType.toLowerCase()} yet.</span>
                      </div>
                    ) : (
                      <ul className="meal-entries">
                        {entries.map((entry) => (
                          <li key={entry._id} className="meal-entry">
                            <button
                              type="button"
                              className="meal-entry-main"
                              onClick={() => {
                                setInspectContext({ meal: mealType, qty: entry.quantity });
                                setInspectFood(entry.food);
                              }}
                            >
                              <img
                                src={buildImageUrl(entry.food.image, 200)}
                                alt={entry.food.name}
                                className="meal-entry-thumb"
                              />
                              <div className="meal-entry-info">
                                <strong>{entry.food.name}</strong>
                                <span className="tabular">
                                  {entry.quantity} {entry.food.servingUnit} · P{' '}
                                  {roundMetric(entry.scaled.protein, 1)}g · C{' '}
                                  {roundMetric(entry.scaled.carbs, 1)}g · F{' '}
                                  {roundMetric(entry.scaled.fats, 1)}g
                                </span>
                              </div>
                            </button>

                            <div className="meal-entry-actions">
                              <span className="meal-entry-kcal tabular">
                                {Math.round(entry.scaled.calories)} kcal
                              </span>
                              <button
                                type="button"
                                className="entry-remove-btn"
                                disabled={removingId === entry._id}
                                onClick={() => handleRemoveTrack(entry._id)}
                                aria-label={`Remove ${entry.food.name} from ${mealType}`}
                                title="Remove entry"
                              >
                                {removingId === entry._id ? '…' : 'Remove'}
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {inspectFood && (
        <FoodDetailModal
          food={inspectFood}
          initialMeal={inspectContext.meal}
          initialDate={selectedDate}
          initialQuantity={inspectContext.qty}
          onClose={() => setInspectFood(null)}
          onAdded={() => {
            fetchDailyTracks();
          }}
        />
      )}
    </main>
  );
}
