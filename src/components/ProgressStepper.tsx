export interface Step {
  label: string;
  status: 'pending' | 'active' | 'done';
}

interface Props {
  steps: Step[];
}

export default function ProgressStepper({ steps }: Props) {
  return (
    <div className="progress-stepper">
      {steps.map((step, i) => (
        <div key={i} className={`step step-${step.status}`}>
          <div className="step-indicator">
            {step.status === 'done' ? (
              <svg viewBox="0 0 16 16" width="14" height="14">
                <path
                  d="M6.5 12L2 7.5l1.4-1.4L6.5 9.2l6.1-6.1L14 4.5z"
                  fill="currentColor"
                />
              </svg>
            ) : step.status === 'active' ? (
              <div className="spinner" />
            ) : (
              <span className="step-number">{i + 1}</span>
            )}
          </div>
          <span className="step-label">{step.label}</span>
        </div>
      ))}
    </div>
  );
}
