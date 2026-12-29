import { ExternalLink } from './ExternalLink'
import { site } from './site'
import { clock, type Status } from './useStatus'

/**
 * "Talk to me live on video". Until `liveCall.url` is set, the preview shows it with a placeholder picture and
 * an inactive button, and the launched site leaves it out completely.
 */
export function LiveCall({ status }: { status: Status | null }) {
  const { url, hours, pictures } = site.liveCall
  if (!url && site.live) return null
  const away = status?.state === 'back' || status?.state === 'off'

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
          <div className="live-status" role="status">
            {status?.state === 'live' && <p className="on">I’m in the room now.</p>}
            {status?.state === 'back' && <p>I’ll be back around {clock(status.until ?? 0)}.</p>}
            {status?.state === 'off' && <p>I’m not in the room right now.</p>}
          </div>
          {hours && <p>I’m usually in the room {hours}.</p>}
          <div className="live-join">
            {away ? (
              <>
                <a className="button" href={`tel:${site.phone.tel}`}>Call {site.phone.display}</a>
                <a className="link" href="#send">Send me a scenario</a>
              </>
            ) : url ? (
              <ExternalLink className="button" href={url}>Join the video call</ExternalLink>
            ) : (
              <button className="button" type="button" disabled>Join the video call</button>
            )}
            {!away && <strong>No account or login needed</strong>}
          </div>
          {!away && (
            <p className="live-note">
              {!url && 'Preview: the call link isn’t connected yet. '}
              Others may be in the room, so keep borrower information off your screen.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
