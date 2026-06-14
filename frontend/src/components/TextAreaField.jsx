import FormField from './FormField';

const TextAreaField = ({ label, hint, className = '', ...props }) => {
  return (
    <FormField label={label} hint={hint}>
      <textarea className={`field min-h-28 ${className}`.trim()} {...props} />
    </FormField>
  );
};

export default TextAreaField;
