import { Avatar as Radix } from "radix-ui";

/** The member's photo, or the first two letters while there is none or it cannot load. */
export const Avatar = ({ name, photo }: { name?: string | null; photo?: string | null }) => (
  <Radix.Root className="avatar" aria-hidden>
    {/* Google refuses some picture requests that carry a referrer */}
    {photo && <Radix.Image className="avatar-image" src={photo} alt="" referrerPolicy="no-referrer" />}
    <Radix.Fallback>{name?.slice(0, 2) ?? "–"}</Radix.Fallback>
  </Radix.Root>
);
