export interface OnboardingRequest {
  heightCm: number;
  weightKg: number;
  age: number;
  gender: "male" | "female";
  maxPullups: number;
}
