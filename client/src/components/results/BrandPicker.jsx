function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function BrandPicker({ brands, selectedId, onChange }) {
  const selected = brands.find((brand) => brand.brandId === selectedId);

  return (
    <section className="rs-picker">
      <label htmlFor="rs-brand-select" className="rs-label">
        Choose a brand
      </label>
      <select
        id="rs-brand-select"
        className="rs-select"
        value={selectedId}
        onChange={(event) => onChange(event.target.value)}
      >
        {brands.map((brand) => (
          <option key={brand.brandId} value={brand.brandId}>
            {brand.brandName}
          </option>
        ))}
      </select>

      {selected && (
        <p className="rs-picker-meta">
          Size chart last checked: {formatDate(selected.lastChecked)}
          {selected.isSample && <span className="rs-badge">Sample data</span>}
        </p>
      )}
    </section>
  );
}
