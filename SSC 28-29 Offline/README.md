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

The **বই** slide has two books, রসায়ন and জীববিজ্ঞান; pick one with the covers on the left. The remote opens
the রসায়ন book, moves to the জীববিজ্ঞান book, opens it, then moves on. Click or drag the
right page to turn forward and the left page to turn back. Drag the slider under the book to browse it fast:
the pages riffle over to follow it, skipping pages on long jumps. Its marks are the chapter starts.
A click off the book and its slider works like everywhere else: Next (or Back, on the left edge of the screen).

## Rebuilding the web presentation

Edit `source/web.html`, then:

    cd source
    npm install
    node buildweb.mjs "../SSC28_SSC29_Offline_Web.html"

Needs Node.js and the Li Ador Noirrit fonts installed for the current Windows user.

The books' pages live in `source/work/book_chem/` and `source/work/book_bio/` (one image per page, the covers,
and `book.json` with the title and chapters). The PDFs are not kept in the repo. To re-render after a book changes:

    node bookpages.mjs chem "path/to/রসায়ন.pdf"
    node bookpages.mjs bio ch01.pdf ch02.pdf … ch15.pdf

The জীববিজ্ঞান book comes as one PDF per chapter; pass them in book order. Its chapter titles are listed in
`bookpages.mjs`. Only its front cover exists, so the inside covers are blank and the back is plain green with the logo.

Then rebuild as above. All pages are embedded, so the presentation file is about 67 MB.
