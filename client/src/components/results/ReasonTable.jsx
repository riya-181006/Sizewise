const MEASUREMENT_LABELS = {
  height: 'Height',
  chest: 'Chest',
  waist: 'Waist',
  hips: 'Hips',
  shoulders: 'Shoulders',
};

const STATUS_LABELS = {
  match: 'Match',
  borderline: 'Borderline',
  tight: 'Too tight',
  loose: 'Too loose',
};

function measurementLabel(name) {
  if (MEASUREMENT_LABELS[name]) {
    return MEASUREMENT_LABELS[name];
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export default function ReasonTable({ reasons }) {
  if (!reasons || reasons.length === 0) {
    return null;
  }

  return (
    <section className="rs-reasons">
      <h2 className="rs-section-title">Why this size</h2>
      <div className="rs-table-wrap">
        <table className="rs-table">
          <thead>
            <tr>
              <th scope="col">Measurement</th>
              <th scope="col">Yours</th>
              <th scope="col">Brand range</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {reasons.map((reason) => (
              <tr key={reason.measurement}>
                <th scope="row">{measurementLabel(reason.measurement)}</th>
                <td>{reason.yours} cm</td>
                <td>
                  {reason.range[0]}–{reason.range[1]} cm
                </td>
                <td>
                  <span className={`rs-pill rs-pill-${reason.status}`}>
                    {STATUS_LABELS[reason.status] || reason.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
