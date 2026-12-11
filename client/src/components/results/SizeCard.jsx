export default function SizeCard({ brandName, size }) {
  if (!size) {
    return (
      <section className="rs-card rs-card-nofit" role="status">
        <h2 className="rs-card-title">No suitable size</h2>
        <p className="rs-card-text">
          None of the sizes in {brandName || 'this brand'} fit your measurements well.
          Try another brand, or check that your measurements are correct.
        </p>
      </section>
    );
  }

  return (
    <section className="rs-card" role="status">
      <p className="rs-card-label">Your size in {brandName}</p>
      <p className="rs-size">{size}</p>
    </section>
  );
}
