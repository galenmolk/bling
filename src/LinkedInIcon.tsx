import { faLinkedin } from '@fortawesome/free-brands-svg-icons/faLinkedin'

const [width, height, , , path] = faLinkedin.icon

export function LinkedInIcon() {
  return (
    <svg className="li-icon" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={String(path)} />
    </svg>
  )
}
