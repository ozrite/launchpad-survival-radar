# How this video was produced

No screen recorder and no editing suite: the talk track is `narr.txt`, narrated with the macOS
`say` voice, and the slides are captured from the running app and composited on a canvas, which
Chromium records to MP4 (`record.html`, generated). Audio and picture are muxed by the recorder, then
normalised to 30 fps / AAC.

| file | what |
|---|---|
| `narr.txt` | the narration, one line per slide |
| `demo30.mp4` | the finished 1:45 demo |
