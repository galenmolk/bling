import { ExternalLink } from './ExternalLink'
import { site } from './site'

/**
 * "Talk to me live on video". Until `liveCall.url` is set, the preview shows it with a placeholder picture and
 * an inactive button, and the launched site leaves it out completely.
 */
export function LiveCall() {
  const { url, hours, pictures } = site.liveCall
  if (!url && site.live) return null

  return (
    <section className="live" id="live">
      <div className="wrap live-in">
        <div className="live-pictures">
          {pictures.map((p) => <img key={p.src} src={p.src} alt={p.alt} width="960" height="540" loading="lazy" />)}
          {pictures.length === 0 && !site.live && <div className="placeholder">Picture of Rob on a call</div>}
        </div>
        <div>
          <h2>Talk to me live on video</h2>
          <p>
            Working on a tough file? Join my video room and we’ll go through it together. If you’re on a computer,
            you can share your screen.
          </p>
          <p>
            Bring a scenario you want to structure before you submit, a condition you’re trying to clear, or a
            question about MGenius.
          </p>
          {hours && <p>I’m usually in the room {hours}.</p>}
          <div className="live-join">
            {url ? (
              <ExternalLink className="button" href={url}>Join the video call</ExternalLink>
            ) : (
              <button className="button" type="button" disabled>Join the video call</button>
            )}
            <strong>No account or login needed</strong>
          </div>
          <p className="live-note">
            {!url && 'Preview: the call link isn’t connected yet. '}
            Others may be in the room, so keep borrower information off your screen.
          </p>
        </div>
      </div>
    </section>
  )
}
