// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Hero() {
  return (
    <>
  <section className="sec dark" id="hero">
      <div className="flood" id="flood" aria-hidden="true"></div>
      <div className="wrap">
        <div className="wm" id="wm" role="img" aria-label="Check"></div>
        <div className="g">
          <p className="spread c1">Document and face verification</p>
          <h1 className="h-md c24 stair"><span style={{'--k': '0'}}>Check who is</span><span style={{'--k': '1'}}>holding the</span><span style={{'--k': '2'}}>document.</span></h1>
          <div className="c24 rise" style={{marginTop: '8px'}}>
            <p className="lead">Identity checks for airport check-in. Show a travel document to the camera, match the traveler against the registry and confirm the face live.</p>
            <div className="row" style={{marginTop: '28px'}}><a className="btn" href="#docscan">Start verification<i className="d"></i></a><a className="lnk" href="#intro">How it works</a></div>
            <p className="note lp-file" id="lpFile" hidden>Opened straight from a file: the database check needs the server. Run the backend (<b>npm run dev</b>) and frontend (<b>npm run dev</b>), then open <b>localhost:5173</b>.</p>
          </div>
        </div>
        <div className="facts lab">
          <span>IDs, passports, visas, licenses, permits</span>
          <span>Checked against the registry</span>
          <span>Live head-turn check</span>
        </div>
      </div>
    </section>

  
    <section className="band" id="band" aria-hidden="true">
      <div className="mq"><div className="mq__t"></div></div>
      <div className="mq out"><div className="mq__t"></div></div>
    </section>
    </>
  );
}
