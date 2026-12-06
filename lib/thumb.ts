// Cover images that were replaced with better ones. Old database rows still hold
// the old address, so it is swapped here wherever a gig image is shown.
const REPLACED: Record<string, string> = {
  "photo-1677442136019-21780ecad995": "photo-1675865254433-6ba341f0f00b",
};

export function fixThumb<T extends string | null | undefined>(src: T): T {
  if (!src) return src;
  let out: string = src;
  for (const [from, to] of Object.entries(REPLACED)) out = out.split(from).join(to);
  return out as T;
}
