import Navigation from '../../../components/Navigation'
import Footer from '../../../components/Footer'
import DanaPlanFitness from '../../../components/DanaPlanFitness'
import { T } from '../../../components/planStyle'

export const metadata = {
  title: 'Jon Schafer · Back to 40, fitness',
  description: 'The strength side of the plan: what I\'m training, in order, and how the workouts build on what I log on Strava.',
}

export default function DanaPlanFitnessPage() {
  return (
    <main className="min-h-screen pb-[47px] md:pb-0" style={{ backgroundColor: T.bg, color: T.ink }}>
      <Navigation backgroundColor={T.bg} textColor={T.ink} />
      <DanaPlanFitness />
      <Footer colophon theme={T} />
    </main>
  )
}
