# Hall video plates

Clips are listed in `plates.json`. Without that file the site shows the 3D hall instead.

- `spots`: looping views. `l` = 16:9 clip, `p` = optional 9:16 clip, `poster` = still, `focus` = the % across
  the picture that phones centre on, `still: true` = the clip is a held still, so the site adds a slow drift and
  smoke. Remove `still` when a real Flow loop replaces it.
- `zones`: clickable areas in % of the frame. `go` is another spot, a room key, `openpaper`, `hub` or `contact`.
  Door signs, the bottom bar and the "Where do you want to go?" menu are all built from these zones.
- `moves`: `go-*.mp4` are the ~2 s glides. They are made from the original 8 s Flow clips (`mv-*.mp4`) with
  `wink-setup/whip-moves.py` in the project folder.
- `zones[].lift`: raises a door sign by that % of the picture so close neighbours do not overlap.
- Any press, the Skip button, Space, Enter or Escape ends a glide at once.
- `go-entrance-right.mp4` is joined with a whip pan by `wink-setup/whip-join.py`.
