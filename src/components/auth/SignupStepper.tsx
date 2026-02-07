import { Progress } from "@/components/ui/progress";

type Props = {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
};

export default function SignupStepper({ currentStep, totalSteps, stepLabels }: Props) {
  const progressValue = ((currentStep) / totalSteps) * 100;

  return (
    <div className="space-y-3 mb-6">
      <Progress value={progressValue} className="h-2" />
      <div className="flex justify-between text-xs text-muted-foreground">
        {stepLabels.map((label, idx) => (
          <span
            key={idx}
            className={`transition-colors ${
              idx < currentStep
                ? "text-primary font-medium"
                : idx === currentStep
                ? "text-foreground font-semibold"
                : ""
            }`}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
