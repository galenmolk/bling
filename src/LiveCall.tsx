import { AskToJoin } from './AskToJoin'
import { ExternalLink } from './ExternalLink'
import { site } from './site'
import { StatusSymbol } from './StatusSymbol'
import { statusText, type Status } from './useStatus'

/**
 * Rob's video room: the offer, where he is, and what to do about it. The picture stands on its own; anything
 * attached to it reads as a caption. Until `liveCall.url` is set, the preview shows this section with a placeholder
 * picture and an inactive button, and the launched site leaves it out completely.
 */
export function LiveCall({ status }: { status: Status | null | undefined }) {
  const { url, hours, pictures } = site.liveCall
  if (!url && site.live) return null
  // Until the first answer arrives, leave the space empty: better a blank moment than the wrong status.
  const checking = status === undefined ? ' checking' : ''
  const away = status?.state === 'back' || status?.state === 'off'

  return (
    <section className="live" id="live">
      <div className="wrap live-in">
        <div>
          <h2>See me face to face, no account needed</h2>
          <p>Got a question? When I’m available, just click and you’re in. No login or download.</p>
          {hours && <p>I’m usually available {hours}.</p>}
          <div className={`live-status${checking}`}>
            <StatusSymbol status={status ?? null} />
            <p role="status">{checking ? '' : statusText(status) || 'Click to see if I’m available.'}</p>
          </div>
          {/* Both sets are always laid out and one is hidden, so nothing moves when the status arrives. */}
          <div className={`live-actions${checking}`}>
            <div className="actions" hidden={away || !!checking}>
              {url ? (
                <ExternalLink className="button" href={url}>Join the video call</ExternalLink>
              ) : (
                <button className="button" type="button" disabled>Join the video call</button>
              )}
              <p>
                {!url && 'Preview: the call link isn’t connected yet. '}
                Others may be in the room, so please keep borrower information off your screen.
              </p>
            </div>
            <div className="actions" hidden={!away}>
              {status?.alerts && url && <AskToJoin />}
              <a className="button button-call" href={`tel:${site.phone.tel}`}>Call {site.phone.display}</a>
              <a className="link" href="#send">Send me a scenario</a>
            </div>
          </div>
        </div>
        {(pictures.length > 0 || !site.live) && (
          <div className="live-pictures">
            {pictures.map((p) => <img key={p.src} src={p.src} alt={p.alt} width="960" height="720" loading="lazy" />)}
            {pictures.length === 0 && <div className="placeholder">Picture of Rob on a call</div>}
          </div>
        )}
      </div>
    </section>
  )
}
