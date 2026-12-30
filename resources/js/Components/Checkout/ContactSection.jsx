import Card from './ui/Card';
import Field from './ui/Field';
import Input from './ui/Input';

export default function ContactSection({ name, onNameChange, email }) {
  return (
    <Card title="Contact">
      <Field label="Recipient full name" required hint={email ? `Order updates go to ${email}` : undefined}>
        <Input
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Alex Morgan"
        />
      </Field>
    </Card>
  );
}
