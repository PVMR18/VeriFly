// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Step2Face() {
  return (
    <>
  <section className="sec dark" id="s2" hidden>
      <div className="wrap">
        <h2 className="h-lg stair"><span style={{'--k': '0'}}>Look at</span><span style={{'--k': '1'}}>the camera.</span></h2>
        <div className="g gap-t">
          <div className="c12">
            <div className="stage">
              <video id="video" playsInline muted></video>
              <canvas id="overlay"></canvas>
              <div className="guide"></div>
              <div className="ph" id="camPh">Camera is off. Press Start scan and allow access when the browser asks.</div>
              <div className="instr" id="instr" hidden></div>
            </div>
            <div className="row" style={{marginTop: '20px'}}><button className="btn" id="startScan" type="button">Start scan<i className="d"></i></button><button className="lnk" id="backTo1" type="button">Back to document</button></div>
            <p className="note muted" id="faceCamMsg" style={{color: 'var(--c4)'}}></p>
          </div>
          <div className="c34">
            <p className="lab panel-h">Liveness steps</p>
            <ul className="chal" id="chal"></ul>
            <p className="lab panel-h" style={{marginTop: '40px'}}>Portrait on document and live capture</p>
            <div className="two three">
              <div className="thumb"><img id="docFaceImg" alt="Portrait cropped from the document" /><span className="lab">From document</span></div>
              <div className="thumb" id="dbFaceBox" hidden><img id="dbFaceImg" alt="Photo stored in the database" /><span className="lab">From database</span></div>
              <div className="thumb"><canvas id="liveFaceCv" width="120" height="150"></canvas><span className="lab">Live capture</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
