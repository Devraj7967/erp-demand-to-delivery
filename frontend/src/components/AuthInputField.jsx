import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const AuthInputField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  icon: Icon,
  placeholder,
  hint,
  required = false,
  autoComplete,
  inputMode,
  className = ''
}) => {
  const isPasswordField = type === 'password';
  const [showPassword, setShowPassword] = useState(false);

  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      <span className="auth-field-shell">
        {Icon ? (
          <span className="auth-field-icon" aria-hidden="true">
            <Icon />
          </span>
        ) : null}
        <input
          type={isPasswordField && showPassword ? 'text' : type}
          name={name}
          className="auth-field-input"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
        />
        {isPasswordField ? (
          <button
            type="button"
            className="auth-field-toggle"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        ) : null}
      </span>
      {hint ? <span className="mt-2 block text-xs leading-5 text-slate-500">{hint}</span> : null}
    </label>
  );
};

export default AuthInputField;
