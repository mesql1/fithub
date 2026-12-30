import type { SessionData, SessionDataStore } from "@auth0/nextjs-auth0/types";

export const inactivityDuration = 7 * 86400;
export const absoluteDuration = 30 * 86400;

// This development store runs in one Node process. A restart requires login.
export class SessionStore implements SessionDataStore {
  private entries = new Map<string, { session: SessionData; until: number }>();

  private read(id: string) {
    const entry = this.entries.get(id);
    if (entry && entry.until > Date.now()) return entry.session;
    this.entries.delete(id);
    return null;
  }

  async get(id: string) {
    return structuredClone(this.read(id));
  }

  private write(id: string, session: SessionData) {
    const until = Math.min(
      Date.now() + inactivityDuration * 1000,
      (session.internal.createdAt + absoluteDuration) * 1000,
    );
    this.entries.set(id, { session: structuredClone(session), until });
  }

  async set(id: string, session: SessionData) {
    for (const key of this.entries.keys()) this.read(key);
    this.write(id, session);
  }

  async update(id: string, session: SessionData) {
    if (!this.read(id)) return false;
    this.write(id, session);
    return true;
  }

  async delete(id: string) {
    this.entries.delete(id);
  }
}

const pending = new Map<string, Promise<void>>();

export async function serialized<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = pending.get(key);
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  pending.set(key, promise);
  try {
    await previous;
    return await task();
  } finally {
    resolve();
    if (pending.get(key) === promise) pending.delete(key);
  }
}
