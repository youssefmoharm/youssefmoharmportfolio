/* The room: a cool light behind the head, a warm one low on the right, a trace
   of violet, slowly breathing. `front` adds the shade that keeps text readable. */
export default function HeroLighting({ front = false }) {
  if (front) return <div aria-hidden className="hero-shade" />;
  return (
    <div aria-hidden className="hero-light">
      <span className="hero-light-cool" />
      <span className="hero-light-warm" />
      <span className="hero-light-violet" />
    </div>
  );
}
