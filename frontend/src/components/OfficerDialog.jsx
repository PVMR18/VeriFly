// Ported 1:1 from the original index.html sent by Sir (checkpoint-verify-updated.zip):
// same markup, text, classes, order and design. Do not restyle here.
export default function OfficerDialog() {
  return (
    <>
  <div className="ofc" id="ofc" hidden role="dialog" aria-modal="true" aria-labelledby="ofcT">
    <div className="ofc__box">
      <h2 id="ofcT">Officer: lane direction</h2>
      <p className="note">Sets whether this device checks people arriving or departing. Changing it clears the traveler being checked.</p>
      <label htmlFor="ofcPin" className="lab">Officer PIN</label>
      <input id="ofcPin" type="password" inputMode="numeric" autoComplete="off" maxLength="12" />
      <p id="ofcMsg" className="note" role="alert"></p>
      <div className="row" style={{gap: '16px', flexWrap: 'wrap'}}><button className="btn" id="ofcEntry" type="button">Set to arrival<i className="d"></i></button><button className="btn" id="ofcExit" type="button">Set to departure<i className="d"></i></button><button className="lnk" id="ofcCancel" type="button">Cancel</button></div>
    </div>
  </div>
    </>
  );
}
