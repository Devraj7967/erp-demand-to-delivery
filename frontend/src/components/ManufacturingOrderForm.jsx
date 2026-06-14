import { useEffect, useMemo, useState } from 'react';
import { formatRoleLabel } from '../constants/auth';
import FormField from './FormField';
import SelectField from './SelectField';
import TextAreaField from './TextAreaField';

const initialState = {
  product: '',
  quantity: 1,
  bom: '',
  assignedTo: '',
  remarks: ''
};

const mapInitialValues = (initialValues) => ({
  product: initialValues?.product?._id || initialValues?.product || '',
  quantity: initialValues?.quantity || 1,
  bom: initialValues?.bom?._id || initialValues?.bom || '',
  assignedTo: initialValues?.assignedTo?._id || initialValues?.assignedTo || '',
  remarks: initialValues?.remarks || ''
});

const ManufacturingOrderForm = ({ initialValues, products, boms, users, onSubmit, saving }) => {
  const [formState, setFormState] = useState(initialState);

  useEffect(() => {
    setFormState(initialValues ? mapInitialValues(initialValues) : initialState);
  }, [initialValues]);

  const availableBoms = useMemo(
    () => boms.filter((bom) => (bom.product?._id || bom.product) === formState.product),
    [boms, formState.product]
  );

  useEffect(() => {
    if (!formState.product) {
      return;
    }

    if (availableBoms.length === 0) {
      setFormState((current) => ({ ...current, bom: '' }));
      return;
    }

    const hasSelectedBom = availableBoms.some((bom) => bom._id === formState.bom);

    if (!hasSelectedBom) {
      setFormState((current) => ({ ...current, bom: availableBoms[0]._id }));
    }
  }, [availableBoms, formState.product, formState.bom]);

  const selectedBom = availableBoms.find((bom) => bom._id === formState.bom);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formState,
      quantity: Number(formState.quantity)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Finished Product"
          name="product"
          value={formState.product}
          onChange={(event) =>
            setFormState((current) => ({
              ...current,
              product: event.target.value,
              bom: ''
            }))
          }
          required
        >
          <option value="">Select product</option>
          {products.map((product) => (
            <option key={product._id} value={product._id}>
              {product.productName} ({product.sku})
            </option>
          ))}
        </SelectField>

        <FormField label="Manufacturing Qty">
          <input
            className="field"
            type="number"
            min="1"
            value={formState.quantity}
            onChange={(event) =>
              setFormState((current) => ({ ...current, quantity: event.target.value }))
            }
            required
          />
        </FormField>

        <SelectField
          label="BoM"
          name="bom"
          value={formState.bom}
          onChange={(event) => setFormState((current) => ({ ...current, bom: event.target.value }))}
          required
        >
          <option value="">Select BoM</option>
          {availableBoms.map((bom) => (
            <option key={bom._id} value={bom._id}>
              {bom.product?.productName || 'BoM'} - {bom.components?.length || 0} components
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Assigned To"
          name="assignedTo"
          value={formState.assignedTo}
          onChange={(event) =>
            setFormState((current) => ({ ...current, assignedTo: event.target.value }))
          }
        >
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user._id} value={user._id}>
              {user.name} ({formatRoleLabel(user.role)})
            </option>
          ))}
        </SelectField>
      </div>

      {selectedBom ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">
            Selected BoM: {selectedBom.product?.productName || 'Manufacturing BoM'}
          </p>
          <p className="mt-1">
            {selectedBom.components?.length || 0} components and {selectedBom.operations?.length || 0}{' '}
            operations will be loaded automatically.
          </p>
        </div>
      ) : null}

      <TextAreaField
        label="Remarks"
        value={formState.remarks}
        onChange={(event) => setFormState((current) => ({ ...current, remarks: event.target.value }))}
      />

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Manufacturing Order'}
        </button>
      </div>
    </form>
  );
};

export default ManufacturingOrderForm;
