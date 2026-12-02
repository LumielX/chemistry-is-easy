/** The result of an engine call that can refuse its input. `reasonTh` is shown to the learner as is. */
export type Result<T> = { ok: true; value: T } | { ok: false; reasonTh: string };

export const okResult = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = <T = never>(reasonTh: string): Result<T> => ({ ok: false, reasonTh });
