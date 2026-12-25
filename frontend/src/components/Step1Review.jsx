// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Step1Review() {
  return (
    <>
  <section className="sec light" id="s1" hidden>
      <div className="wrap">
        <h2 className="h-lg stair"><span style={{'--k': '0'}}>Check what</span><span style={{'--k': '1'}}>was read.</span></h2>
        <div className="g gap-t">
          <div className="c12">
            <div className="panel">
              <h3><span className="lab-lg">Captured document</span><span className="lab muted">Step 1</span></h3>
              <div className="prog" id="prog" hidden>
                <div className="track"><i id="fill"></i></div>
                <p id="progText"></p>
              </div>
              <div className="preview" id="preview" hidden><canvas id="docCanvas"></canvas></div>
              <p className="note" id="capHint" style={{marginTop: '0'}}>Nothing captured yet. Show a document to the camera above and it is read automatically.</p>
              <div className="row" style={{marginTop: '20px'}}><button className="btn dark-btn" id="rescan" type="button">Scan again<i className="d"></i></button></div>
              <details className="upl" id="upl"><summary>Camera not working? Upload a file instead</summary>
              <div className="drop" id="drop" tabIndex="0" role="button" aria-label="Upload a document">
                <p className="h-md" style={{margin: '0', maxWidth: 'none', color: 'var(--c1)'}}>Drop it here</p>
                <p>JPG, PNG, WebP or PDF. Photograph the whole page, flat and in good light, with the two or three lines of small text at the bottom in view.</p>
                <button className="btn dark-btn" id="pick" type="button">Choose file<i className="d"></i></button>
                <input type="file" id="file" accept="image/*,application/pdf" hidden />
              </div>
              </details>
              <p className="note" id="modelStatus">Face models load in the background.</p>
            </div>
          </div>
          <div className="c34">
            <div className="panel">
              <h3><span className="lab-lg">Extracted details</span><span className="lab muted" id="docState">Waiting for a document</span></h3>
              <div className="fields" id="fields"></div>
              <div className="row" style={{marginTop: '24px', gap: '16px'}}><button className="btn dark-btn" id="saveDoc" type="button" disabled>Save this document<i className="d"></i></button><button className="lnk" id="skipDoc" type="button" hidden>Skip this document</button><span id="saveHint" className="lab muted"></span></div>
              <div className="mrz" id="mrzBox" data-lenis-prevent hidden>
                <div className="lab">Machine-readable zone</div>
                <pre id="mrzText"></pre>
                <div className="chips" id="mrzChips"></div>
              </div>
              <details className="raw"><summary>Show raw text read from the image</summary><pre id="rawText" data-lenis-prevent></pre></details>
            </div>
          </div>
          <p className="spread c1" style={{marginTop: '28px'}}>Document checks</p>
          <div className="c24" style={{marginTop: '20px'}}>
            <ul className="checks" id="checks"><li className="warn"><i className="dash"></i><div><b>No document yet</b><span>Upload a file to run the checks.</span></div><em className="st">Waiting</em></li></ul>
            <p className="lab" style={{marginTop: '36px'}}>Cross-check between documents</p>
            <ul className="checks" id="xchecks" style={{marginTop: '12px'}}></ul>
            <p className="lab" style={{marginTop: '36px'}}>Database verification</p>
            <ul className="checks" id="dbchecks" style={{marginTop: '12px'}}></ul>
            <div className="row" style={{marginTop: '28px'}}><button className="btn dark-btn" id="toStep2" type="button" disabled>Continue to face scan<i className="d"></i></button><span id="nextHint" className="lab muted"></span></div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
