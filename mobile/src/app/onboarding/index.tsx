import { Redirect } from 'expo-router'
import { useStore } from '../../store/useStore'
import { PASSOS } from './_layout'

export default function OnboardingIndex() {
  const passo = useStore((s) => s.onboardingPasso)
  const destino = PASSOS[Math.min(Math.max(passo, 1), PASSOS.length) - 1]
  return <Redirect href={`/onboarding/${destino}`} />
}
