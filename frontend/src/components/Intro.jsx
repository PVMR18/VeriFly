// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Intro() {
  return (
    <>
  <div id="intro">
      <section className="sec light" aria-labelledby="lpHow">
        <div className="wrap">
          <h2 className="h-lg stair" id="lpHow"><span style={{'--k': '0'}}>Three steps</span><span style={{'--k': '1'}}>at the desk.</span></h2>
          <ol className="lp-steps gap-t">
          <li className="lp-step" data-lq="up"><span className="lab">Step 1</span><h3 className="h-md">Document.</h3><p>Hold it up to the camera. The details are read for you, and check digits and dates are tested.</p></li>
          <li className="lp-step" data-lq="up"><span className="lab">Step 2</span><h3 className="h-md">Face.</h3><p>The traveler follows a short head-turn prompt. The live face is compared with the document portrait.</p></li>
          <li className="lp-step" data-lq="up"><span className="lab">Step 3</span><h3 className="h-md">Result.</h3><p>A verdict with every check listed, and a report the officer can download.</p></li>
          </ol>
        </div>
      </section>

      <section className="sec dark" aria-labelledby="lpChecks">
        <div className="wrap">
          <div className="g">
            <div className="c12">
              <h2 className="h-lg stair" id="lpChecks"><span style={{'--k': '0'}}>Four ways</span><span style={{'--k': '1'}}>to be sure.</span></h2>
              <p className="lead lp-gap">Photos and camera frames stay in this browser. The details read from the documents go to the checkpoint server, which matches them with the registry.</p>
            </div>
            <ul className="c34 lp-list" data-lq="up">
              <li><b>The document itself</b><span>Machine-readable check digits, expiry and date of birth.</span></li>
              <li><b>Document against document</b><span>Details must agree across everything the traveler shows.</span></li>
              <li><b>Registry record</b><span>Number, name, dates and the stored photo are compared with the database.</span></li>
              <li><b>Live face</b><span>A head-turn check, then a match with the document portrait.</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="sec light" aria-labelledby="lpDocs">
        <div className="wrap">
          <h2 className="h-lg stair" id="lpDocs"><span style={{'--k': '0'}}>Bring the</span><span style={{'--k': '1'}}>passport first.</span></h2>
          <p className="lead lp-gap">Its nationality and the lane direction decide which other documents are asked for.</p>
          <ul className="lp-docs gap-t">
          <li><span className="lab">01</span><b>Passport</b><span>Photo page, with the two small lines at the bottom</span><em className="lab">Required</em></li>
          <li><span className="lab">02</span><b>National ID</b><span>Front side, photo facing the camera</span><em className="lab">Where needed</em></li>
          <li><span className="lab">03</span><b>Visa</b><span>Read for type, entries, stay and validity</span><em className="lab">Where needed</em></li>
          <li><span className="lab">04</span><b>Driving license</b><span>Read for number, dates and portrait</span><em className="lab">Where needed</em></li>
          <li><span className="lab">05</span><b>Residence permit</b><span>Read for number, dates and portrait</span><em className="lab">Where needed</em></li>
          </ul>
          <div className="row gap-t"><a className="btn dark-btn" href="#docscan">Start verification<i className="d"></i></a></div>
        </div>
      </section>
    </div>
    </>
  );
}
