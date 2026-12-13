export const Avatar = ({ name }: { name?: string | null }) => (
  <span className="avatar" aria-hidden>
    {name?.slice(0, 2) ?? "–"}
  </span>
);
