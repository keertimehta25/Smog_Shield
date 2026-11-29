/** Household questions: people, health, commute, cooking and heating. */

import { COMMUTE_MODES, COOKING_FUELS, HEATING_TYPES } from '../../../shared/schemas';
import type { ProfileFormProps } from './formProps';
import { CheckField, NumberField, SelectField } from './fields';

/** Fields shown when the plan is for a household. */
export function HouseholdFields({ form, errors, onChange }: Pick<ProfileFormProps, 'form' | 'errors' | 'onChange'>) {
  return (
    <>
      <div className="grid">
        <NumberField
          id="adults"
          error={errors.adults}
          label="Adults"
          value={form.adults}
          min={1}
          max={20}
          onChange={(adults) => onChange({ adults })}
        />
        <NumberField
          id="children"
          error={errors.children}
          label="Children"
          value={form.children}
          min={0}
          max={20}
          onChange={(children) => onChange({ children })}
        />
        <NumberField
          id="seniors"
          error={errors.seniors}
          label="Older adults (65+)"
          value={form.seniors}
          min={0}
          max={20}
          onChange={(seniors) => onChange({ seniors })}
        />
        <SelectField
          id="commuteMode"
          error={errors.commuteMode}
          label="Main way you travel to work or school"
          value={form.commuteMode}
          options={COMMUTE_MODES}
          onChange={(commuteMode) => onChange({ commuteMode })}
        />
        <NumberField
          id="commuteKm"
          error={errors.commuteKm}
          label="One-way distance (km)"
          value={form.commuteKm}
          min={0}
          max={200}
          onChange={(commuteKm) => onChange({ commuteKm })}
        />
        <SelectField
          id="cooking"
          error={errors.cooking}
          label="Cooking fuel"
          value={form.cooking}
          options={COOKING_FUELS}
          onChange={(cooking) => onChange({ cooking })}
        />
        <SelectField
          id="heating"
          error={errors.heating}
          label="Winter heating"
          value={form.heating}
          options={HEATING_TYPES}
          onChange={(heating) => onChange({ heating })}
        />
      </div>
      <fieldset>
        <legend>Health and home</legend>
        <CheckField
          label="Someone has asthma or another breathing or heart condition"
          checked={form.respiratoryCondition}
          onChange={(respiratoryCondition) => onChange({ respiratoryCondition })}
        />
        <CheckField
          label="We already own an air purifier"
          checked={form.hasPurifier}
          onChange={(hasPurifier) => onChange({ hasPurifier })}
        />
      </fieldset>
    </>
  );
}
