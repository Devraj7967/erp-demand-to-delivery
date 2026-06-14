import { useEffect, useState } from 'react';

const initialState = {
  vendorName: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: ''
};

const VendorForm = ({ initialValues, onSubmit, saving }) => {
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
        <label className="mb-2 block text-sm font-semibold text-slate-700">Vendor Name</label>
        <input
          className="field"
          name="vendorName"
          value={formState.vendorName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Contact Person</label>
        <input
          className="field"
          name="contactPerson"
          value={formState.contactPerson}
          onChange={handleChange}
        />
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
          {saving ? 'Saving...' : 'Save Vendor'}
        </button>
      </div>
    </form>
  );
};

export default VendorForm;

