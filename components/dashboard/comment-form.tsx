"use client";

import { useActionState, useState } from "react";
import { addCommentAction, type FormState } from "@/lib/actions/announcements";
import { Button, Icon, Input } from "@/components/ui";

const initialState: FormState = {};
const emojis = ["👍", "🔥", "😄", "🎉", "🙏", "💪", "📌", "✅"];

export function CommentForm({
  announcementId,
  parentCommentId,
  placeholder = "Tulis komentar...",
}: {
  announcementId: string;
  parentCommentId?: number;
  placeholder?: string;
}) {
  const [state, formAction, pending] = useActionState(addCommentAction, initialState);
  const [value, setValue] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="announcementId" value={announcementId} />
      {parentCommentId ? (
        <input type="hidden" name="parentCommentId" value={parentCommentId} />
      ) : null}
      <div className="flex items-center gap-gutter-sm">
        <Input
          id={`comment-input-${announcementId}-${parentCommentId ?? "root"}`}
          name="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className="py-1.5 text-body-sm"
          required
        />
        <Button type="submit" size="sm" variant="dark" disabled={pending}>
          <Icon name="send" className="text-[16px]" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => {
              setValue((current) => `${current}${emoji}`);
              document
                .getElementById(`comment-input-${announcementId}-${parentCommentId ?? "root"}`)
                ?.focus();
            }}
            className="w-8 h-8 grid place-items-center border-2 border-ink rounded-sm bg-surface-lowest hover:bg-surface-low text-sm"
            aria-label={`Tambah emoji ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
      {state.error ? <span className="font-body text-body-sm text-error">{state.error}</span> : null}
    </form>
  );
}
