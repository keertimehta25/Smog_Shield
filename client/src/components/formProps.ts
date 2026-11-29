/** Props shared by the profile form and its parts. */

import type { FormEvent } from 'react';
import type { FieldErrors, FormState } from '../formState';

/** Form state and the handlers the page supplies. */
export interface ProfileFormProps {
  form: FormState;
  /** What is wrong with each field, keyed by field id. */
  errors: FieldErrors;
  onChange: (patch: Partial<FormState>) => void;
  onSubmit: (event: FormEvent) => void;
  onLocate: () => void;
  locating: boolean;
  /** A status or error message about device location, announced politely. */
  locationNote: string;
  loading: boolean;
}
