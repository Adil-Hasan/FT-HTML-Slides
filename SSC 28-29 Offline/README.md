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

On the **বই** slide the remote's first Next opens the রসায়ন book and the second moves on. Click or drag the
right page to turn forward and the left page to turn back. Drag the slider under the book to browse it fast:
the pages riffle over to follow it, skipping pages on long jumps. Its marks are the chapter starts.
A click off the book and its slider works like everywhere else: Next (or Back, on the left edge of the screen).

## Rebuilding the web presentation

Edit `source/web.html`, then:

    cd source
    npm install
    node buildweb.mjs "../SSC28_SSC29_Offline_Web.html"

Needs Node.js and the Li Ador Noirrit fonts installed for the current Windows user.

The book's pages live in `source/work/book_chem/` (one image per PDF page, the covers cut from `work/chem1.png`,
and `chapters.json`). The PDF itself is not kept in the repo. To re-render after the book changes:

    node bookpages.mjs "path/to/রসায়ন.pdf"

Then rebuild as above. All pages are embedded, so the presentation file is about 39 MB.
