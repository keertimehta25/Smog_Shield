/** Choice between planning for a household and for a community group. */

import type { ProfileFormProps } from './formProps';

/** A radio group; changing it swaps the rest of the form. */
export function ModeToggle({ form, onChange }: Pick<ProfileFormProps, 'form' | 'onChange'>) {
  return (
    <fieldset className="mode">
      <legend>Who is this plan for?</legend>
      <label className="check">
        <input type="radio" name="audience" checked={form.audience === 'household'} onChange={() => onChange({ audience: 'household' })} />
        My household
      </label>
      <label className="check">
        <input type="radio" name="audience" checked={form.audience === 'community'} onChange={() => onChange({ audience: 'community' })} />A
        community group (housing society, school or neighbourhood)
      </label>
    </fieldset>
  );
}
