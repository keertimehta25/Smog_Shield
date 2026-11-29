/** Community questions: group type, size, driving share and facilities. */

import { GROUP_TYPES } from '../../../shared/schemas';
import type { ProfileFormProps } from './formProps';
import { CheckField, NumberField, SelectField } from './fields';

/** Fields shown when the plan is for a housing society, school or neighbourhood. */
export function CommunityFields({ form, errors, onChange }: Pick<ProfileFormProps, 'form' | 'errors' | 'onChange'>) {
  return (
    <>
      <div className="grid">
        <SelectField
          id="groupType"
          error={errors.groupType}
          label="Type of group"
          value={form.groupType}
          options={GROUP_TYPES}
          onChange={(groupType) => onChange({ groupType })}
        />
        <NumberField
          id="members"
          error={errors.members}
          label="Number of people"
          value={form.members}
          min={5}
          max={50000}
          hint="Residents, students and staff together."
          onChange={(members) => onChange({ members })}
        />
        <NumberField
          id="drivingSharePercent"
          error={errors.drivingSharePercent}
          label="Share who drive to work or school (%)"
          value={form.drivingSharePercent}
          min={0}
          max={100}
          onChange={(drivingSharePercent) => onChange({ drivingSharePercent })}
        />
        <NumberField
          id="commuteKm"
          error={errors.commuteKm}
          label="Typical one-way drive (km)"
          value={form.commuteKm}
          min={0}
          max={200}
          onChange={(commuteKm) => onChange({ commuteKm })}
        />
      </div>
      <fieldset>
        <legend>Facilities</legend>
        <CheckField
          label="We already have a clean-air room with air purifiers"
          checked={form.hasCleanAirRoom}
          onChange={(hasCleanAirRoom) => onChange({ hasCleanAirRoom })}
        />
      </fieldset>
    </>
  );
}
