'use strict';
// What testers should try in each version. Optional: only used while "testing" is true in version.js.
// Every version in version.js needs a list here. Each line: a short id that never changes, what to do, and what should happen.
// Words in <b> are names on the screen, exactly as shown. This file is public: never put names or private details in it.
APP.tests = {
  '1.5.2': [
    ['same-152', 'Open the app after the update.', 'It says “Updated to version 1.5.2”, and your list is just as it was.'],
    ['help-152', 'Tap the question mark.', 'Help opens, and shows <b>Version 1.5.2</b> at the top.']
  ],
  '1.5.1': [
    ['walk-line', 'Tap the question mark, then <b>Show me around</b>.', 'The title and the buttons at the top are on one line.'],
    ['walk-line-largest', 'Choose the largest text in <b>Colors and text size</b>, then open <b>Show me around</b> again.', 'They are still on one line, and every button shows.']
  ],
  '1.5.0': [
    ['walk-buttons', 'Tap the question mark, then <b>Show me around</b>. Tap <b>Next</b> until the end, then <b>Back</b>.', 'The buttons at the bottom never move. The last one says <b>Finish</b>.'],
    ['walk-close', 'Open <b>Show me around</b> again, and tap the X at the top.', 'It closes, and your list is as it was.'],
    ['walk-largest', 'Choose the largest text in <b>Colors and text size</b>, then open <b>Show me around</b>.', 'Every button shows, and the words can be scrolled.'],
    ['back-message', 'On the main screen, press your phone’s Back button once.', 'A short message says to press it again to leave. It doesn’t cover a button.']
  ],
  '1.4.0': [
    ['same-14', 'Open the app after the update.', 'It says “Updated to version 1.4.0”, and your list is just as it was.'],
    ['help-version-14', 'Tap the question mark.', 'Help opens, and shows <b>Version 1.4.0</b> at the top.']
  ],
  '1.3.4': [
    ['same', 'Open the app after the update.', 'It says “Updated to version 1.3.4”, and your list is just as it was.'],
    ['help-version', 'Tap the question mark.', 'Help opens, and shows <b>Version 1.3.4</b> at the top.']
  ],
  '1.3.3': [
    ['message-tap', 'Open <b>Menu</b>, then <b>Share</b>, then <b>Copy the link</b> on a computer. Tap the short message at the bottom.', 'The message closes at once, and nothing behind it is pressed.'],
    ['message-read', 'When a short message shows, tap the letter A with sound waves on it.', 'It’s read aloud, and stays until the reading is done.']
  ],
  '1.3.2': [
    ['picture-colors', 'Open <b>Menu</b>, then <b>Colors and text size</b>. Tap the speech bubble, then tap the small picture.', 'The picture shows each theme’s colors and the box for <b>High contrast</b>.'],
    ['picture-ticks', 'Tick something on your list. Then tap the speech bubble, and tap the small picture.', 'The words on your list are covered, and the picture doesn’t show which boxes are ticked.']
  ],
  '1.3.1': [
    ['picture-tap', 'Tap the speech bubble, then tap the small picture. Tap it again.', 'It’s easy to tap. It opens large, then goes small again. If the speech bubble isn’t there, feedback is off in this app.'],
    ['help-words', 'Tap the question mark and search for “backup”.', 'Only the topics about backups are listed.']
  ],
  '1.3.0': [
    ['picture', 'Add something to the list, then tap the speech bubble. Tap the small picture.', 'It shows the screen you were on. What you typed is covered by plain bars. If the speech bubble isn’t there, feedback is off in this app.'],
    ['picture-box', 'In <b>Feedback</b>, look at the box beside <b>Add this picture of the screen</b>.', 'It isn’t ticked until you tick it.'],
    ['picture-menu', 'Tap <b>Menu</b>, then the speech bubble at the top of it. Tap the small picture.', 'It shows the menu, with its words easy to read.']
  ],
  '1.2.0': [
    ['back-close', 'Tap <b>Menu</b>, then press your phone’s Back button.', 'The menu closes, and the app stays open.'],
    ['back-leave', 'On the main screen, press Back once and wait a few seconds. Then press Back twice.', 'The first press says to press Back again to leave. Two presses in a row leave the app.'],
    ['system', 'Tap <b>Menu</b>, then <b>Colors and text size</b>. Look under Light or dark.', 'The choices are System, Light and Dark. System follows your phone.']
  ],
  '1.1.0': [
    ['look', 'Tap <b>Menu</b>, then <b>Colors and text size</b>. Change the theme and text size, close the app and open it again.', 'Your choices are still there.'],
    ['about', 'Tap <b>Menu</b>, then <b>About this app</b>.', 'It names Jim Perry, then Claude, with a button to our other apps.'],
    ['read', 'If you see the letter A with sound waves, tap it, then tap it again.', 'It reads the screen, then stops. If your phone has no voice of its own, the button isn’t there.']
  ],
  '1.0.0': [
    ['add', 'Type something in <b>Add to the list</b> and tap <b>Add</b>.', 'It shows at the bottom of the list.'],
    ['done', 'Tap an item to check it off. Close the app completely and open it again.', 'The item is still there, and still checked.'],
    ['offline', 'Turn on airplane mode and open the app from its icon.', 'It opens, and your list is there.'],
    ['backup', 'Tap <b>Menu</b>, <b>Backup</b>, then <b>Save a backup file</b>. Delete an item, then use <b>Bring back a backup file</b>.', 'The deleted item is back.'],
    ['copy', 'In <b>Backup</b>, look for <b>Earlier copies on this device</b> and tap <b>Bring back</b>.', 'It asks first, then shows the list as it was.'],
    ['look', 'Tap <b>Menu</b>, then <b>Colors and text size</b>. Try each theme, <b>Dark</b>, <b>High contrast</b> and <b>Largest</b>.', 'Everything is easy to read and nothing is cut off.'],
    ['help', 'Tap the question mark and search for “backup”.', 'Only the topics about backups are listed.'],
    ['share', 'Tap <b>Menu</b>, then <b>Share</b>. Point another phone at the code.', 'The app opens on the other phone.']
  ]
};
