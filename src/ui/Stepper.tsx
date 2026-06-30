interface Props {
  steps: string[];
  current: number;
}

export function Stepper({ steps, current }: Props) {
  return (
    <div className="stepper">
      {steps.map((label, i) => (
        <div key={label} className={`step-chip ${i === current ? 'active' : ''} ${i < current ? 'done' : ''}`}>
          <span className="num">{i < current ? '✓' : i + 1}</span>
          {label}
        </div>
      ))}
    </div>
  );
}
