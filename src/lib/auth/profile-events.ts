// Lightweight client-side event helper keeping AppShell avatar in sync after profile picture updates.
"use client";

const AVATAR_UPDATED_EVENT = "orange:avatar-updated";

export function emitProfileAvatarUpdated(avatarUrl: string | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ avatarUrl: string | null }>(AVATAR_UPDATED_EVENT, {
      detail: { avatarUrl },
    })
  );
}

export function subscribeProfileAvatarUpdated(
  onUpdate: (avatarUrl: string | null) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  function handleEvent(event: Event) {
    const customEvent = event as CustomEvent<{ avatarUrl?: string | null }>;
    onUpdate(customEvent.detail?.avatarUrl ?? null);
  }
  window.addEventListener(AVATAR_UPDATED_EVENT, handleEvent);
  return () => {
    window.removeEventListener(AVATAR_UPDATED_EVENT, handleEvent);
  };
}
