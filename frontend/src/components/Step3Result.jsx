// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function Step3Result() {
  return (
    <>
  <section className="sec light" id="s3" hidden>
      <div className="wrap">
        <div className="verdict" id="verdict"></div>
        <section className="idc gap-t" id="idc" aria-label="Person summary">
          <div className="idc-top">
            <div className="idc-face">
              <img className="idc-pic" id="idcPic" alt="Live capture" />
              <div className="idc-pct"><b id="idcPct">0%</b><span className="lab">Face match</span></div>
            </div>
            <div className="idc-name"><span className="lab">Person name</span><p className="h-md" id="idcName"></p></div>
          </div>
          <dl className="idc-grid">
            <div><dt className="lab">Gender</dt><dd id="idcGender"></dd></div>
            <div><dt className="lab">Nationality</dt><dd id="idcNat"></dd></div>
            <div><dt className="lab">Date of birth</dt><dd id="idcDob"></dd></div>
          </dl>
          <div className="idc-val" id="idcVal"><span className="lab">Valid / Invalid</span><b className="h-md" id="idcValT"></b></div>
        </section>
        <ul className="prs gap-t" id="tiles"></ul>
        <div className="g gap-t">
          <div className="c12">
            <p className="lab-lg" style={{marginBottom: '16px'}}>Verified details</p>
            <table className="rec" id="rec"></table>
          </div>
          <div className="c34">
            <p className="lab-lg" style={{marginBottom: '16px'}}>All checks</p>
            <ul className="checks" id="allChecks"></ul>
            <div className="row" style={{marginTop: '28px'}}><button className="btn dark-btn" id="dl" type="button">GET REPORT<i className="d"></i></button><button className="lnk" id="again" type="button">Verify another</button></div>
          </div>
          <p className="note c24" style={{marginTop: '0'}}>This page checks that the document is readable and consistent (check digits, dates, printed text against the machine-readable zone) and that the live face matches the portrait. It cannot tell a skilful forgery or an edited photo from a genuine document, and the liveness test is a basic challenge-response, not a certified anti-spoofing system. For real onboarding decisions, run these checks on a server together with security-feature inspection and an issuer or registry lookup.</p>
        </div>
      </div>
    </section>
    </>
  );
}
