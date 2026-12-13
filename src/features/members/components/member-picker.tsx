"use client";

import { Avatar } from "@/components/ui/avatar";
import { useMembers } from "../hooks";

type Props = { label: string; name?: string; value?: number[]; onChange?: (ids: number[]) => void };

/** Tick any number of members. Give a value to control it, or a name to read it from a form. */
export function MemberPicker({ label, name, value, onChange }: Props) {
  const { data: members = [] } = useMembers();

  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="picker">
        {members.map((member) => (
          <label key={member.id} className="chip">
            <input
              type="checkbox"
              name={name}
              value={member.id}
              checked={value?.includes(member.id)}
              onChange={value && ((event) => onChange?.(event.target.checked ? [...value, member.id] : value.filter((id) => id !== member.id)))}
            />
            <Avatar name={member.name} photo={member.photo} />
            {member.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
