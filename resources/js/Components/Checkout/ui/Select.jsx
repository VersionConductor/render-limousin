import { theme } from '../theme';

/** options: [{ value, label }] */
export default function Select({ options = [], placeholder, className = '', ...props }) {
  return (
    <select className={`${theme.input} cursor-pointer ${className}`} {...props}>
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label || o.value}
        </option>
      ))}
    </select>
  );
}
