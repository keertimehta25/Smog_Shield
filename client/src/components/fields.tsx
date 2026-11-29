/** Small accessible form building blocks: labelled fields, checkboxes and titled sections. */

import type { ReactNode } from 'react';
import { LABELS } from '../labels';

/** Accessibility attributes passed to the control inside a {@link Field}. */
export interface FieldAria {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

/** A labelled control. The hint, when there is one, is linked to the control for screen readers. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  /** What is wrong with this field, if anything. Linked to the control and announced with it. */
  error?: string;
  children: (aria: FieldAria) => ReactNode;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  hint?: string;
  error?: string;
  onChange: (value: number) => void;
}

/** A labelled number input. */
export function NumberField({ id, label, value, min, max, hint, error, onChange }: NumberFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      {(aria) => <input {...aria} type="number" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />}
    </Field>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  error?: string;
  onChange: (value: string) => void;
}

/** A labelled drop-down whose option text comes from the shared labels. */
export function SelectField({ id, label, value, options, error, onChange }: SelectFieldProps) {
  return (
    <Field id={id} label={label} error={error}>
      {(aria) => (
        <select {...aria} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((option) => (
            <option key={option} value={option}>
              {LABELS[option]}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

/** A labelled checkbox. */
export function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** A titled card whose heading labels the region for screen readers. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = `h-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="card">
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}
