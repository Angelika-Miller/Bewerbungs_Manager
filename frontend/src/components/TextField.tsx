import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  label: string
  value: string
  onValueChange: (value: string) => void
  suggestions?: string[]
}

function TextField({
  label,
  value,
  onValueChange,
  suggestions,
  ...inputProps
}: TextFieldProps) {
  const listId = useId()
  return (
    <label>
      {label}
      <input
        {...inputProps}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        list={suggestions ? listId : undefined}
      />
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
    </label>
  )
}

export default TextField
