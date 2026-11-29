/** The household or community form, including the device-location button. */

import { CommunityFields } from './CommunityFields';
import type { ProfileFormProps } from './formProps';
import { HouseholdFields } from './HouseholdFields';
import { LocationFields } from './LocationFields';
import { ModeToggle } from './ModeToggle';

/** Re-exported so callers import the form and its props from one place. */
export type { ProfileFormProps } from './formProps';

/** The profile form for either audience. */
export function ProfileForm(props: ProfileFormProps) {
  const { form, errors, onChange, onSubmit, loading } = props;
  return (
    <form onSubmit={onSubmit} className="card" aria-labelledby="form-title" noValidate>
      <h2 id="form-title">{form.audience === 'household' ? 'About your household' : 'About your community group'}</h2>
      <ModeToggle form={form} onChange={onChange} />
      <LocationFields {...props} />
      {form.audience === 'household' ? (
        <HouseholdFields form={form} errors={errors} onChange={onChange} />
      ) : (
        <CommunityFields form={form} errors={errors} onChange={onChange} />
      )}
      <button type="submit" disabled={loading}>
        {loading ? 'Checking air and building your plan…' : 'Get my smog plan'}
      </button>
    </form>
  );
}
