import { useTheme } from '@hooks/useTheme';

export default function SunsetStripe() {
  useTheme(); // Ensure theme is initialized

  return (
    <div class="sunset-stripe-band no-print" aria-hidden="true" />
  );
}