import type { FormValues } from "./common.types";

export type NavigationMode = "linear" | "visited" | "free";
export type ProgressVariant = "stepper" | "bar" | "dots" | "fraction";

export interface MultiStepSettings {
  initialStepId?: string;
  navigationMode?: NavigationMode;
  validateOnNext?: boolean;
  validateOnPrevious?: boolean;
  showProgress?: boolean;
  progressVariant?: ProgressVariant;
  showStepTitles?: boolean;
  showStepNumbers?: boolean;
  navigation?: {
    showPrevious?: boolean;
    showNext?: boolean;
    showSubmit?: boolean;
    previousLabel?: string;
    nextLabel?: string;
    submitLabel?: string;
    buttonPosition?: "left" | "center" | "right";
  };
  theme?: {
    primaryColor?: string;
    primaryText?: string;
    progressColor?: string;
    progressTrackColor?: string;
    buttonBackgroundColor?: string;
    buttonTextColor?: string;
    mode?: "light" | "dark" | null;
  };
}

export interface StepInfo {
  id: string;
  key: string;
  title: string;
  description: string;
  kind: "standard" | "review";
  index: number;
}

export interface StepChangeDetails {
  step: StepInfo;
  previousStep: StepInfo | null;
  stepValues: FormValues;
  previousStepValues: FormValues;
}

export interface StepRuntimeState {
  activeStepId: string | null;
  eligibleStepIds: string[];
  visitedStepIds: string[];
  completedStepIds: string[];
  isNavigating: boolean;
  navigationError?: string;
}

export interface StepNavigationResult {
  status: "success" | "validation_failed" | "blocked" | "not_found" | "cancelled" | "boundary";
  previousStepId?: string;
  currentStepId?: string;
  message?: string;
}
