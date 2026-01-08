import { Link } from 'react-router-dom'

export function FeatureCard({ icon, title, description, to }) {
  const Wrapper = to ? Link : 'div'
  const wrapperProps = to ? { to } : {}

  return (
    <Wrapper
      {...wrapperProps}
      className="group rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20"
    >
      <div className="mb-3 text-3xl">{icon}</div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-white/60 leading-relaxed">{description}</p>
    </Wrapper>
  )
}

export default FeatureCard
