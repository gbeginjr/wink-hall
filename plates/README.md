# Hall video plates

Put the Flow (or Unreal) clips here and list them in `plates.json`. While there is no
`plates.json` in this folder, the site shows the 3D hall instead.

Format of plates.json:

    {"start":"entrance","order":["entrance","signature","stage","left","right"],
     "spots":{"entrance":{"label":"Entrance","l":"plates/01-entrance.mp4","p":"plates/01-entrance-9x16.mp4",
                          "doors":[{"k":"studio","x":12,"y":30,"w":9,"h":38}], "doorsP":[...]}},
     "moves":{"entrance>stage":{"l":"plates/m-entrance-stage.mp4","p":"..."}}}

- l = landscape 16:9 clip, p = portrait 9:16 clip (optional). Spots loop, moves play once.
- doors = clickable areas in % of the clip frame. k is a room key (screening, studio, newsroom,
  helpline, shop, green, sky), "bar", or "spot" with "to":"<spot>". doorsP is the same for portrait.
- Optional "clip":"<move key>" on a door plays that move before entering the room.
