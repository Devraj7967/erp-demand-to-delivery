import { useEffect, useState } from 'react';
import FormField from './FormField';
import TextAreaField from './TextAreaField';

const initialState = {
  name: '',
  description: '',
  active: true
};

const WorkCenterForm = ({ initialValues, onSubmit, saving }) => {
  const [formState, setFormState] = useState(initialState);

  useEffect(() => {
    setFormState(initialValues ? { ...initialState, ...initialValues } : initialState);
  }, [initialValues]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formState);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField label="Work Center Name">
        <input
          className="field"
          value={formState.name}
          onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
          required
        />
      </FormField>

      <TextAreaField
        label="Description"
        value={formState.description}
        onChange={(event) =>
          setFormState((current) => ({ ...current, description: event.target.value }))
        }
      />

      <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-brand-600"
          checked={formState.active}
          onChange={(event) =>
            setFormState((current) => ({ ...current, active: event.target.checked }))
          }
        />
        Work center is active
      </label>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Work Center'}
        </button>
      </div>
    </form>
  );
};

export default WorkCenterForm;
