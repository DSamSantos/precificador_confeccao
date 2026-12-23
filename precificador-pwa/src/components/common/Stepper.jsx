import { Component } from 'preact';

export default function Stepper({ steps = [], currentStep = 1, className = '' }) {
  return (
    <nav className={`stepper ${className}`} aria-label="Progresso da precificação">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;

        return (
          <div key={step.id || stepNumber} className="stepper-step">
            <div className={`stepper-indicator ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
              {isCompleted ? '✓' : stepNumber}
            </div>
            <span className={`stepper-label ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
              {step.label}
            </span>
            {index < steps.length - 1 && <div className="stepper-connector" />}
          </div>
        );
      })}
    </nav>
  );
}

// Wizard-specific stepper with 3 fixed steps
export function WizardStepper({ currentStep = 1, className = '' }) {
  const steps = [
    { id: 1, label: 'O que vou fazer' },
    { id: 2, label: 'Materiais' },
    { id: 3, label: 'Trabalho' }
  ];
  return <Stepper steps={steps} currentStep={currentStep} className={className} />;
}