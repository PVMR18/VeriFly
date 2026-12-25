// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function DocScan() {
  return (
    <>
  <section className="sec dark scan" id="docscan" hidden>
      <div className="wrap">
        <div className="sc">
          <div className="sc-l">
            <p className="lab" style={{color: 'var(--c4)'}}><span id="dIdxL">01</span> / Show it to the camera</p>
            <h2 className="dname" id="dName">National ID.</h2>
            <p className="lead dtip" id="dTip"></p>
            <p className="lab reads"><b>Reads</b> <span id="dReads"></span></p>
            <ul className="dl" id="dList" aria-label="Choose the document you will show"></ul>
            <p className="note" id="docsSum" style={{color: 'var(--c4)'}}></p>
            <div className="row" style={{marginTop: '28px'}}><button className="btn" id="camBtn" type="button">Open camera<i className="d"></i></button><button className="lnk" id="capNow" type="button" disabled>Capture now</button></div>
            <p className="note" id="camMsg" style={{color: 'var(--c4)'}}></p>
          </div>
          <div className="dcard" id="dcard">
            <div className="dc-h lab"><span>Camera scan</span><span><span id="dIdxR">01</span> / 05</span></div>
            <div className="dc-b">
              <div className="pn pn-s">
                <span className="pcap">Sample</span>
                <div className="sdw" id="sdw">
                  <div className="sdoc" id="sdoc">
                    <div className="sd-head"><span id="sdTitle"></span><span className="sd-s">Specimen</span></div>
                    <div className="sd-body"><div className="sd-photo"></div><ul className="sd-rows" id="sdRows"></ul></div>
                    <div className="sd-mrz" id="sdMrz" hidden></div>
                  </div>
                  <i className="sd-line" id="sdLine"></i>
                </div>
              </div>
              <div className="pn cstage" id="cstage">
                <video id="dvideo" playsInline muted hidden></video>
                <canvas id="capShot" hidden></canvas>
                <div className="cguide" id="cguide"><i></i><i></i><i></i><i></i><b className="cscan"></b></div>
                <div className="cph" id="cph">Camera is off. Press Open camera and allow access when the browser asks.</div>
                <span className="pcap">Camera</span>
                <div className="cinstr" id="cinstr" hidden></div>
              </div>
            </div>
            <p className="dstat" id="dstat" aria-live="polite"></p>
            <div className="segs" id="segs"></div>
            <ul className="gate" id="gate" aria-live="polite"></ul>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
