# Saving and loading

## Saved as you work

The app saves the whole project half a second after every change, in the storage of your browser for this web site.
While you type or drag a slider, it saves every half second, and it saves at once when you close or leave the tab. When
you open the app again in the same browser, on the same computer, your project is back where you left it. There is no
save button, and nothing is sent to a server.

The project includes the labels with their pictures, the decks, all settings, the labels ticked for printing and their
places on the sheet.

The storage of the browser is not a safe place for good:

- Clearing the browsing data of the browser ("cookies and site data") deletes the project.
- A private window forgets the project when it closes.
- Another browser, or another computer, has a storage of its own and doesn't see the project.

Export the project to a file to keep it safe.

The storage of the browser holds only about 5 MB per web site. Pictures on labels take the most room, so a project
with many large pictures can grow past it. The app then can't save your changes, and shows a red box above the deck:
"Your changes could not be saved." Until it goes away, your changes are lost when you close the app. Click **Export**
right away to keep them in a file. Then make room: remove large pictures, or put smaller ones on the labels. The box
goes away with the next change that the app can save again.

## Undo and redo

The two arrows in the header take back your last changes, one step at a time, and bring them back again. ++ctrl+z++ and
++ctrl+shift+z++ do the same (++cmd++ on a Mac).

- Undo covers every change of a label, a deck or a project setting, also a deleted label or deck, and a project that you
  replaced with [Import](#import). What you type in one go is one step.
- A label that comes back is on its keys again, ticked for printing as before, and selected.
- What you only look at, such as the zoom, is not a step, and neither is the arrangement of the sheet in the print view.
  Undo waits while the print view is open.
- The app remembers the last 100 steps, until you close or reload the page.

## The app in two tabs

If you open the app in a second tab of the same browser, both tabs show the same project. A change in one tab appears in
the other one, which then says "Your project was changed in another tab." The zoom, the selected label and the open deck
stay separate for each tab.

If you change the project in both tabs within the same half second, the later change wins. **Undo** in the other tab
brings back what was replaced there.

## If the saved project can't be read

The project in the storage of the browser can be damaged, for example after a crash of the computer. The app then says
"Your saved project can't be read" when you open it, and asks how to go on. It changes nothing until you choose, so you
can also close the page and decide later: the question comes back when you open the app again.

- **Import a backup** opens a project file that you [exported](#export) before, in place of the damaged project. If
  the file holds no project, the app says so, and you can choose another one.
- **Download the damaged data** saves it as `localdeck_labels_damaged.json` into your downloads. The app can't open
  this file, but someone who knows JSON, the format of the [project file](../reference/project-file.md), may be able to
  repair it. The question stays open, so that you can choose how to go on.
- **Start a new project** deletes the damaged project and fills the deck with starter labels, as on your first visit.
  The app asks once more before it does.

## Export

**Export** in the header saves the whole project as a file named `localdeck_labels.json` into your downloads. The file
holds everything the app saves, including the pictures. [Project file](../reference/project-file.md) describes its
content.

## Import

**Import** in the header loads a project from such a file.

!!! warning "Import replaces your project"
    The imported file replaces the project in the app: its labels, its decks and its settings. It doesn't add to them.
    Before it does, the app asks "Replace your project?": **Cancel** keeps your project as it is. Export the current
    project before you import another one, if you want to keep it. [Undo](#undo-and-redo) brings it back only until you
    close or reload the page.

A file from an older version of the app is updated while it loads. A file without labels is an empty project: the
label library is empty after the import. If the file is not a JSON file at all, or a JSON file that holds no project
(neither decks nor labels), the app says "This file holds no project", without asking first, and keeps the project as it was. Import only
files that the app exported.

[Backing up your labels](../guides/backup.md) shows how to keep a copy and how to move the project to another computer.
