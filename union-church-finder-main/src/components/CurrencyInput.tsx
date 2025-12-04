import { Input } from "@/components/ui/input";
import { forwardRef, useEffect, useRef } from "react";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: number;
  onChange: (value: number) => void;
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, className, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const formatCurrency = (val: number): string => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(val);
    };

    const parseCurrency = (val: string): number => {
      // Remove tudo exceto números
      const numbers = val.replace(/\D/g, '');
      // Converte centavos para reais (divide por 100)
      return numbers ? parseFloat(numbers) / 100 : 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = parseCurrency(e.target.value);
      onChange(newValue);
    };

    const displayValue = formatCurrency(value);

    useEffect(() => {
      // Sincronizar ref externo
      if (ref && typeof ref === 'function') {
        ref(inputRef.current);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = inputRef.current;
      }
    }, [ref]);

    return (
      <Input
        {...props}
        ref={inputRef}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        className={`text-right ${className || ''}`}
      />
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';
