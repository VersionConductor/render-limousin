import { theme } from '../theme';

export default function Input({ className = '', ...props }) {
  return <input className={`${theme.input} ${className}`} {...props} />;
}
