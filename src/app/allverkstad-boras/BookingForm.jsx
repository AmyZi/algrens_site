"use client";
import { useState } from "react";

const CF7_FORM_ID = '172';
const CF7_ENDPOINT = `https://www.ahlgrens.eu/web/index.php?rest_route=/contact-form-7/v1/contact-forms/${CF7_FORM_ID}/feedback`;
const UNIT_TAG = "wpcf7-f172-p1-o1";

export default function BookingForm() {
  const [status, setStatus] = useState("idle"); // idle | sending | ok | error

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    const fd = new FormData(e.currentTarget);
    fd.append("_wpcf7", CF7_FORM_ID);              // TODO
    fd.append("_wpcf7_unit_tag", UNIT_TAG);
    fd.append("_wpcf7_locale", "sv_SE");
    try {
      const res = await fetch(CF7_ENDPOINT, { method: "POST", body: fd });
      const data = await res.json();
      setStatus(data.status === "mail_sent" ? "ok" : "error");
      if (data.status === "mail_sent") e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="allverkstad__form" onSubmit={onSubmit}>
      <label>Namn<input name="your-name" required autoComplete="name" /></label>
      <label>Telefon<input name="your-phone" type="tel" required autoComplete="tel" /></label>
      <label>E-post<input name="your-email" type="email" required autoComplete="email" /></label>
      <label>Registreringsnummer<input name="your-reg" /></label>
      <label>Fordon
        <select name="your-vehicle" required defaultValue="">
          <option value="" disabled>Välj fordon</option>
          <option>Personbil</option>
          <option>Mopedbil / Moppebil</option>
          <option>A-traktor</option>
          <option>Husbil</option>
        </select>
      </label>
      <label>Tjänst
        <select name="your-service" required defaultValue="">
          <option value="" disabled>Välj tjänst</option>
          <option>Service</option>
          <option>Kamremsbyte</option>
          <option>Felsökning / reparation</option>
          <option>Annat</option>
        </select>
      </label>
      <label>Önskad tid och meddelande<textarea name="your-message" rows="4" /></label>
      <button className="allverkstad__btn allverkstad__btn--dark" disabled={status === "sending"}>
        {status === "sending" ? "Skickar…" : "Skicka bokningsförfrågan"}
      </button>
      {status === "ok" && <p role="status">Tack! Vi återkommer så snart vi kan.</p>}
      {status === "error" && <p role="alert">Något gick fel. Ring oss eller försök igen.</p>}
    </form>
  );
}