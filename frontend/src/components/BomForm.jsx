import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import FormField from './FormField';
import SelectField from './SelectField';

const createInitialState = () => ({
  product: '',
  components: [{ componentProduct: '', quantity: 1 }],
  operations: [{ operationName: '', durationMinutes: 30, workCenter: '' }],
  active: true
});

const mapInitialValues = (initialValues) => ({
  product: initialValues?.product?._id || initialValues?.product || '',
  components:
    initialValues?.components?.map((component) => ({
      componentProduct: component.componentProduct?._id || component.componentProduct || '',
      quantity: component.quantity
    })) || [{ componentProduct: '', quantity: 1 }],
  operations:
    initialValues?.operations?.map((operation) => ({
      operationName: operation.operationName || '',
      durationMinutes: operation.durationMinutes || 30,
      workCenter: operation.workCenter?._id || operation.workCenter || ''
    })) || [{ operationName: '', durationMinutes: 30, workCenter: '' }],
  active: typeof initialValues?.active === 'boolean' ? initialValues.active : true
});

const BomForm = ({ initialValues, products, componentProducts, workCenters, onSubmit, saving }) => {
  const [formState, setFormState] = useState(createInitialState());

  useEffect(() => {
    setFormState(initialValues ? mapInitialValues(initialValues) : createInitialState());
  }, [initialValues]);

  const updateComponent = (index, field, value) => {
    setFormState((current) => ({
      ...current,
      components: current.components.map((component, componentIndex) =>
        componentIndex === index ? { ...component, [field]: value } : component
      )
    }));
  };

  const updateOperation = (index, field, value) => {
    setFormState((current) => ({
      ...current,
      operations: current.operations.map((operation, operationIndex) =>
        operationIndex === index ? { ...operation, [field]: value } : operation
      )
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formState,
      components: formState.components.map((component) => ({
        componentProduct: component.componentProduct,
        quantity: Number(component.quantity)
      })),
      operations: formState.operations.map((operation) => ({
        operationName: operation.operationName,
        durationMinutes: Number(operation.durationMinutes),
        workCenter: operation.workCenter
      }))
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SelectField
        label="Finished Product"
        name="product"
        value={formState.product}
        onChange={(event) => setFormState((current) => ({ ...current, product: event.target.value }))}
        required
      >
        <option value="">Select finished product</option>
        {products.map((product) => (
          <option key={product._id} value={product._id}>
            {product.productName} ({product.sku})
          </option>
        ))}
      </SelectField>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Components</h4>
            <p className="text-xs text-slate-500">Define every material needed for one BoM.</p>
          </div>
          <button
            type="button"
            className="btn-secondary gap-2 px-3 py-2"
            onClick={() =>
              setFormState((current) => ({
                ...current,
                components: [...current.components, { componentProduct: '', quantity: 1 }]
              }))
            }
          >
            <FiPlus />
            Add Component
          </button>
        </div>

        <div className="space-y-3">
          {formState.components.map((component, index) => (
            <div key={`${component.componentProduct}-${index}`} className="grid gap-3 md:grid-cols-[1.5fr_0.7fr_auto]">
              <SelectField
                label={`Component ${index + 1}`}
                name={`component-${index}`}
                value={component.componentProduct}
                onChange={(event) => updateComponent(index, 'componentProduct', event.target.value)}
                required
              >
                <option value="">Select component</option>
                {componentProducts.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.productName} ({product.sku})
                  </option>
                ))}
              </SelectField>
              <FormField label="Qty per BoM">
                <input
                  className="field"
                  type="number"
                  min="0.0001"
                  step="0.01"
                  value={component.quantity}
                  onChange={(event) => updateComponent(index, 'quantity', event.target.value)}
                  required
                />
              </FormField>
              <div className="flex items-end">
                <button
                  type="button"
                  className="btn-secondary gap-2 px-3 py-2"
                  onClick={() =>
                    setFormState((current) => ({
                      ...current,
                      components:
                        current.components.length === 1
                          ? current.components
                          : current.components.filter((_, componentIndex) => componentIndex !== index)
                    }))
                  }
                >
                  <FiTrash2 />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Operations</h4>
            <p className="text-xs text-slate-500">These steps generate work orders automatically.</p>
          </div>
          <button
            type="button"
            className="btn-secondary gap-2 px-3 py-2"
            onClick={() =>
              setFormState((current) => ({
                ...current,
                operations: [
                  ...current.operations,
                  { operationName: '', durationMinutes: 30, workCenter: '' }
                ]
              }))
            }
          >
            <FiPlus />
            Add Operation
          </button>
        </div>

        <div className="space-y-3">
          {formState.operations.map((operation, index) => (
            <div
              key={`${operation.operationName}-${index}`}
              className="grid gap-3 md:grid-cols-[1.2fr_0.8fr_1fr_auto]"
            >
              <FormField label={`Operation ${index + 1}`}>
                <input
                  className="field"
                  value={operation.operationName}
                  onChange={(event) => updateOperation(index, 'operationName', event.target.value)}
                  required
                />
              </FormField>
              <FormField label="Duration (mins)">
                <input
                  className="field"
                  type="number"
                  min="1"
                  value={operation.durationMinutes}
                  onChange={(event) => updateOperation(index, 'durationMinutes', event.target.value)}
                  required
                />
              </FormField>
              <SelectField
                label="Work Center"
                name={`work-center-${index}`}
                value={operation.workCenter}
                onChange={(event) => updateOperation(index, 'workCenter', event.target.value)}
                required
              >
                <option value="">Select work center</option>
                {workCenters.map((workCenter) => (
                  <option key={workCenter._id} value={workCenter._id}>
                    {workCenter.name}
                  </option>
                ))}
              </SelectField>
              <div className="flex items-end">
                <button
                  type="button"
                  className="btn-secondary gap-2 px-3 py-2"
                  onClick={() =>
                    setFormState((current) => ({
                      ...current,
                      operations:
                        current.operations.length === 1
                          ? current.operations
                          : current.operations.filter((_, operationIndex) => operationIndex !== index)
                    }))
                  }
                >
                  <FiTrash2 />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-brand-600"
          checked={formState.active}
          onChange={(event) =>
            setFormState((current) => ({ ...current, active: event.target.checked }))
          }
        />
        BoM is active
      </label>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save BoM'}
        </button>
      </div>
    </form>
  );
};

export default BomForm;
