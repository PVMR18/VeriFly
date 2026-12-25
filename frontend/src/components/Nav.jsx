// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Nav() {
  return (
    <>
  <header className="nav" id="nav">
    <div className="wrap nav__in">
      <a className="nav__brand" href="#top"><span className="dmark" aria-hidden="true"><i></i><i></i></span>Checkpoint</a>
      <ol className="steps" id="steps" aria-label="Progress">
        <li className="on" data-s="1"><i></i>Document</li>
        <li data-s="2"><i></i>Face</li>
        <li data-s="3"><i></i>Result</li>
      </ol>
      <button className="dirbadge" id="dirBadge" type="button" aria-label="Lane direction. Officer only">Arrival</button>
    </div>
    <div className="sp" aria-hidden="true"></div>
  </header>
  <div className="wipe" id="wipe" aria-hidden="true"></div>
    </>
  );
}
