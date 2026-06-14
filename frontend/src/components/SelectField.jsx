import FormField from './FormField';

const SelectField = ({ label, hint, children, ...props }) => {
  return (
    <FormField label={label} hint={hint}>
      <select className="field" {...props}>
        {children}
      </select>
    </FormField>
  );
};

export default SelectField;
