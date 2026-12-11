import { Link } from 'react-router-dom';
import './LandingPage.css';

const HERO_PRIMARY_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80';
const HERO_SECONDARY_IMAGE =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80';
const PREVIEW_MEAL_IMAGE =
  'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&q=80';
const PREVIEW_LUNCH_IMAGE =
  'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=400&q=80';

export default function LandingPage() {
  return (
    <main className="landing">
      {/* Editorial Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">Daily Nutrition Journal</span>
            <h1 className="hero-title">
              Nourishment, observed with <em>quiet clarity</em>.
            </h1>
            <p className="hero-subtitle">
              Nutrify helps you understand what you eat each day—pairing real nutritional
              data with a calm, personal food journal designed for everyday consistency.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary">
                Start your journal
              </Link>
              <Link to="/login" className="btn btn-outline">
                Sign in to account
              </Link>
            </div>
            <div className="hero-footnote">
              <span>Personal calorie targets</span>
              <span className="footnote-sep" aria-hidden="true">/</span>
              <span>Four daily meals</span>
              <span className="footnote-sep" aria-hidden="true">/</span>
              <span>Micronutrient detail</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo-main">
              <img
                src={HERO_PRIMARY_IMAGE}
                alt="Fresh seasonal bowl with grains, greens, and roasted vegetables"
              />
            </div>
            <div className="hero-specimen">
              <div className="specimen-top">
                <span className="specimen-label">Daily Intake</span>
                <span className="specimen-dot" aria-hidden="true" />
              </div>
              <div className="specimen-metric tabular">
                <strong>1,480</strong>
                <span>/ 2,000 kcal</span>
              </div>
              <div className="specimen-bar" aria-hidden="true">
                <div className="specimen-bar-fill" style={{ width: '74%' }} />
              </div>
              <div className="specimen-macros tabular">
                <div>
                  <span>Protein</span>
                  <strong>78 g</strong>
                </div>
                <div>
                  <span>Carbs</span>
                  <strong>164 g</strong>
                </div>
                <div>
                  <span>Fats</span>
                  <strong>52 g</strong>
                </div>
              </div>
            </div>
            <div className="hero-photo-inset">
              <img
                src={HERO_SECONDARY_IMAGE}
                alt="Vibrant fresh salad prepared with whole vegetables"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Benefits */}
      <section id="benefits" className="benefits">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">The Nutrify Approach</span>
            <h2>Built around everyday eating habits, not spreadsheets.</h2>
          </div>

          <div className="benefits-grid">
            <article className="benefit-item">
              <span className="benefit-index tabular">01</span>
              <h3>Track daily food consumption</h3>
              <p>
                Log meals across Breakfast, Lunch, Dinner, and Snacks with exact serving
                quantities and move effortlessly between dates.
              </p>
            </article>
            <article className="benefit-item">
              <span className="benefit-index tabular">02</span>
              <h3>Understand nutritional values</h3>
              <p>
                Inspect protein, carbohydrates, fats, fiber, sugar, and key minerals scaled
                proportionally to the portion you actually ate.
              </p>
            </article>
            <article className="benefit-item">
              <span className="benefit-index tabular">03</span>
              <h3>Monitor daily calorie intake</h3>
              <p>
                See meal-level calorie totals alongside your full daily balance so every
                choice sits clearly in context.
              </p>
            </article>
            <article className="benefit-item">
              <span className="benefit-index tabular">04</span>
              <h3>Keep personal nutrition goals</h3>
              <p>
                Set your own daily calorie target, track remaining energy, and view your
                current BMI directly from your profile.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Application Preview */}
      <section id="preview" className="preview-section">
        <div className="container preview-grid">
          <div className="preview-editorial">
            <span className="eyebrow">Inside the Journal</span>
            <h2>Every meal organized with intention.</h2>
            <p>
              Instead of cluttered charts and noisy badges, your dashboard brings together
              what matters today: your calorie goal, macro balance, BMI context, and a clean
              log for every meal.
            </p>
            <Link to="/register" className="btn btn-sage">
              Create your profile
            </Link>
          </div>

          <div className="preview-frame" aria-label="Application preview">
            <div className="preview-frame-header">
              <div>
                <span className="preview-date">Today · Daily Journal</span>
                <strong className="preview-greeting">Morning &amp; Midday Balance</strong>
              </div>
              <span className="preview-target tabular">Target 2,100 kcal</span>
            </div>

            <div className="preview-progress-row">
              <div className="preview-calories tabular">
                <strong>942</strong>
                <span>kcal consumed · 1,158 remaining</span>
              </div>
              <div className="preview-track" aria-hidden="true">
                <div className="preview-track-fill" style={{ width: '45%' }} />
              </div>
            </div>

            <div className="preview-meals">
              <div className="preview-meal-row">
                <img src={PREVIEW_MEAL_IMAGE} alt="Banana serving" />
                <div className="preview-meal-info">
                  <span className="preview-meal-tag">Breakfast</span>
                  <strong>Banana · 150 g</strong>
                </div>
                <span className="preview-meal-kcal tabular">134 kcal</span>
              </div>

              <div className="preview-meal-row">
                <img src={PREVIEW_LUNCH_IMAGE} alt="Balanced grain lunch bowl" />
                <div className="preview-meal-info">
                  <span className="preview-meal-tag">Lunch</span>
                  <strong>Balanced Bowl · 250 g</strong>
                </div>
                <span className="preview-meal-kcal tabular">465 kcal</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="final-cta">
        <div className="container final-cta-box">
          <div className="final-cta-copy">
            <span className="eyebrow final-cta-eyebrow">Begin Today</span>
            <h2>Build a steadier relationship with your daily nutrition.</h2>
          </div>
          <div className="final-cta-actions">
            <Link to="/register" className="btn btn-accent">
              Create free account
            </Link>
            <Link to="/login" className="btn btn-sage">
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
