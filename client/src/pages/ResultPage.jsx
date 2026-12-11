import { useEffect, useState } from 'react';
import { getBrands, getRecommendation } from '../services/api';
import BrandPicker from '../components/results/BrandPicker';
import SizeCard from '../components/results/SizeCard';
import InBetweenAlert from '../components/results/InBetweenAlert';
import ReasonTable from '../components/results/ReasonTable';
import '../components/results/results.css';

export default function ResultPage({ profile, onEdit }) {
  const [brands, setBrands] = useState([]);
  const [brandId, setBrandId] = useState('');
  const [result, setResult] = useState(null);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [resultLoading, setResultLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  // Load the brand list. Runs again when the user presses "Try again".
  useEffect(() => {
    let ignore = false;
    setBrandsLoading(true);
    setError('');

    getBrands()
      .then((list) => {
        if (ignore) return;
        setBrands(list);
        setBrandId((current) => current || (list.length > 0 ? list[0].brandId : ''));
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setBrandsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  // Ask for the size whenever the brand or the profile changes.
  // "ignore" drops the answer of an old request if the user already picked another brand.
  useEffect(() => {
    if (!profile || !brandId) return undefined;

    let ignore = false;
    setResultLoading(true);
    setResult(null);
    setError('');

    getRecommendation(brandId, profile)
      .then((data) => {
        if (!ignore) setResult(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setResultLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [brandId, profile, attempt]);

  if (!profile) {
    return (
      <main className="rs-page">
        <div className="rs-empty">
          <h1>No profile yet</h1>
          <p>Add your measurements first to see your size.</p>
          <button type="button" className="rs-btn rs-btn-primary" onClick={onEdit}>
            Add measurements
          </button>
        </div>
      </main>
    );
  }

  const selectedBrand = brands.find((brand) => brand.brandId === brandId);
  const brandName = selectedBrand ? selectedBrand.brandName : '';

  return (
    <main className="rs-page">
      <header className="rs-header">
        <div>
          <h1>Your size</h1>
          <p className="rs-subtitle">Based on the measurements saved in your profile.</p>
        </div>
        <button type="button" className="rs-btn rs-btn-secondary" onClick={onEdit}>
          Edit measurements
        </button>
      </header>

      {brandsLoading && (
        <p className="rs-status" role="status">
          Loading brands...
        </p>
      )}

      {!brandsLoading && !error && brands.length === 0 && (
        <p className="rs-status">No brands are available yet.</p>
      )}

      {brands.length > 0 && (
        <BrandPicker brands={brands} selectedId={brandId} onChange={setBrandId} />
      )}

      {error && (
        <div className="rs-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="rs-btn rs-btn-secondary"
            onClick={() => setAttempt((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {resultLoading && (
        <p className="rs-status" role="status">
          Finding your size...
        </p>
      )}

      {result && !resultLoading && (
        <>
          <SizeCard brandName={brandName} size={result.size} />
          {result.size && result.alternative && (
            <InBetweenAlert size={result.size} alternative={result.alternative} />
          )}
          {result.size && <ReasonTable reasons={result.reasons} />}
        </>
      )}
    </main>
  );
}
