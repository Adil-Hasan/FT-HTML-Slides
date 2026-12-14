# SSC'28 & SSC'29 Offline Course

Presentation for the offline course at Mirpur-10, made for a smartboard with a slide changer.

## Files

- `SSC28_SSC29_Offline_Web.html`: **the current presentation**. One self-contained file; open it in Chrome.
- `SSC28_SSC29_Course_Fee_Gift_Plan_Animated.html`: earlier slide-style HTML version.
- `SSC28_SSC29_Course_Fee_Gift_Plan_v2.pptx`: earlier PowerPoint version (green board).
- `SSC28_SSC29_Course_Fee_Gift_Plan.pptx`: first PowerPoint draft (black background).
- `source/`: the template, build scripts and pictures.

## Controls

Next: right arrow, Page Down, Space, Enter, tap or swipe. Back: left arrow or Page Up.
`F` or `F5` for full screen, `.` or `B` to blank the screen.

## Rebuilding the web presentation

Edit `source/web.html`, then:

    cd source
    npm install
    node buildweb.mjs "../SSC28_SSC29_Offline_Web.html"

Needs Node.js and the Li Ador Noirrit fonts installed for the current Windows user.
