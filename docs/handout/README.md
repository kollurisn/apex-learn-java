# The Help guide (PDF)

`Apex_Learn_Java_Guide.tex` is the source of the guide that opens from the **Help** tab.
The pictures of the app are in `img/`.

To change the guide:

1. Edit `Apex_Learn_Java_Guide.tex` (and replace pictures in `img/` if a screen changed).
2. Build it: `latexmk -pdf Apex_Learn_Java_Guide.tex`
3. Copy the new `Apex_Learn_Java_Guide.pdf` to `public/help/` (replace the old one).
4. Delete the extra build files (`.aux`, `.log`, `.nav`, ...) and push.
