import { useEffect, useState } from 'react';

const initialState = {
  name: '',
  phone: '',
  email: '',
  address: ''
};

const CustomerForm = ({ initialValues, onSubmit, saving }) => {
  const [formState, setFormState] = useState(initialState);

  useEffect(() => {
    setFormState(initialValues ? { ...initialState, ...initialValues } : initialState);
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(formState);
      }}
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Customer Name</label>
        <input className="field" name="name" value={formState.name} onChange={handleChange} required />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Phone</label>
          <input className="field" name="phone" value={formState.phone} onChange={handleChange} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
          <input
            className="field"
            type="email"
            name="email"
            value={formState.email}
            onChange={handleChange}
          />
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Address</label>
        <textarea className="field min-h-28" name="address" value={formState.address} onChange={handleChange} />
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Customer'}
        </button>
      </div>
    </form>
  );
};

export default CustomerForm;

