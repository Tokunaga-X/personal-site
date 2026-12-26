/**
 * Mixtape playlist.
 *
 * Swap in the real songs by editing this list only. Each entry needs a title,
 * an artist, and a src. src can be a file in public/ (for example
 * "/audio/mixtape/your-song.mp3") or an absolute URL. cover is optional; when
 * present it sits in the middle of the record.
 *
 * Keep new files near -18 LUFS integrated, true peak -1.5 dBTP, so one song
 * doesn't jump in volume. iOS ignores audio.volume, and the player uses one
 * fixed gain for the whole list. A short local file is the reliable choice.
 * A remote URL has to allow CORS.
 */

export type MixtapeTrack = {
  title: string;
  artist: string;
  src: string;
  cover?: string;
};

export const mixtape: MixtapeTrack[] = [
  {
    title: "Make Love",
    artist: "Daft Punk",
    src: "/audio/mixtape/make-love.mp3",
  },
];
