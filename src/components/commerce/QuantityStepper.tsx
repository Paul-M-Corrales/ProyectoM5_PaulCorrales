interface Props {
  value: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}

const stepClass = "size-9 cursor-pointer rounded-full bg-raised font-bold disabled:cursor-not-allowed disabled:opacity-40";

export function QuantityStepper({ value, max, label, onChange }: Props) {
  return (
    <div role="group" aria-label={`Cantidad de ${label}`} className="inline-flex items-center gap-3">
      <button type="button" className={stepClass} aria-label="Restar uno" disabled={value <= 1}
        onClick={() => onChange(value - 1)}>−</button>
      <output className="w-6 text-center font-semibold">{value}</output>
      <button type="button" className={stepClass} aria-label="Sumar uno" disabled={value >= max}
        onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
