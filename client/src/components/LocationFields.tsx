/** City or PIN code, device location and the optional AQI override. */

import type { ProfileFormProps } from './formProps';
import { Field } from './fields';

/** Typing a place clears any device location, so the two never disagree. */
export function LocationFields({ form, errors, onChange, onLocate, locating, locationNote }: ProfileFormProps) {
  return (
    <div className="grid">
      <Field id="city" label="City or PIN code" hint="We look up live air quality for this place." error={errors.city}>
        {(aria) => (
          <input
            {...aria}
            value={form.city}
            onChange={(e) => onChange({ city: e.target.value, coords: null })}
            autoComplete="address-level2"
            required
          />
        )}
      </Field>
      <div className="field">
        <span className="label-like" id="locate-label">
          Or use your device
        </span>
        <button type="button" className="secondary" onClick={onLocate} disabled={locating} aria-describedby="locate-note">
          {locating ? 'Finding your location…' : 'Use my device location'}
        </button>
        <p className="hint" id="locate-note" aria-live="polite">
          {form.coords
            ? 'Using your device location, rounded to about 1 km. Typing a place above switches back.'
            : locationNote || 'Optional. Your position is rounded before it is used and is never stored.'}
        </p>
      </div>
      <Field
        id="aqiOverride"
        label="Today's AQI (optional)"
        hint="Only fill this if live data fails for your place."
        error={errors.aqiOverride}
      >
        {(aria) => (
          <input
            {...aria}
            type="number"
            min={0}
            max={500}
            value={form.aqiOverride}
            onChange={(e) => onChange({ aqiOverride: e.target.value })}
          />
        )}
      </Field>
    </div>
  );
}
