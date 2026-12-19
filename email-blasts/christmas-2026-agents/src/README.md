Animated GIF sources. Each scene takes `?f=<frame>&n=<frames>`.
Needs `thumb/` (card photos and logo04.png) and `fonts-local.css` beside the HTML.

    node render.cjs tree.html 600 820 12 frames 1.5
    ffmpeg -framerate 6.67 -i frames/f%02d.png -vf palettegen=max_colors=256 pal.png
    ffmpeg -framerate 6.67 -i frames/f%02d.png -i pal.png -lavfi "paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 tree.gif

Header: `node render.cjs header.html 600 230 12 frames 2`, 128 colors, no dither.
