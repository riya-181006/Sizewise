export default function InBetweenAlert({ size, alternative }) {
  return (
    <aside className="rs-alert" role="note">
      <strong>You are between two sizes.</strong>
      <p>
        {size} is the closest match, but {alternative} may also fit you. Check the table
        below and choose the one you prefer.
      </p>
    </aside>
  );
}
