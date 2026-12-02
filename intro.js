const introDrawings = {
  orbit: 'M17 50a33 33 0 1 0 66 0a33 33 0 1 0-66 0 M12 76C-4 63 70-6 87 22S32 99 12 76Z M42 43a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M77 11l3 6 7 1-5 4 1 7-6-4-6 4 1-7-5-4 7-1Z',
  window: 'M10 17h80v58H10Z M10 28h80 M16 22h3m4 0h3m4 0h3 M19 35h62v31H19Z M29 45l-5 5 5 5m41-10 5 5-5 5 M45 60l10-20 M29 83h42 M43 75l-4 8m18-8 4 8',
  spark: 'M50 6c3 30 14 41 44 44-30 3-41 14-44 44-3-30-14-41-44-44 30-3 41-14 44-44Z M76 7c1 11 5 15 16 16-11 1-15 5-16 16-1-11-5-15-16-16 11-1 15-5 16-16Z',
  shutter: 'M8 50a42 42 0 1 0 84 0a42 42 0 1 0-84 0 M36 20l31 8 11 29-19 23-31-8-9-30Z M36 20l-1 37L19 42 M67 28 36 46l-1 11m43 0L50 40l-14 6m23 34V45m-31 27 31-17',
  flower: 'M50 38C29 34 29 8 50 8s21 26 0 30C63 21 87 29 88 46c1 16-20 25-30 12 21 4 25 27 8 34-17 7-30-12-17-28-6 21-31 25-39 9-8-16 11-31 28-23-20-8-15-32 2-35 M39 49a11 11 0 1 0 22 0a11 11 0 1 0-22 0',
  wave: 'M7 50h86 M7 50c11 0 13-30 24-30s12 60 24 60 15-45 24-45c8 0 5 15 14 15 M14 18v64m24-73v12m0 58v12m24-82v12m0 58v12m24-73v64',
  disc: 'M7 50a43 43 0 1 0 86 0a43 43 0 1 0-86 0 M14 50a36 36 0 1 0 72 0a36 36 0 1 0-72 0 M35 50a15 15 0 1 0 30 0a15 15 0 1 0-30 0 M46 50a4 4 0 1 0 8 0a4 4 0 0 0-8 0 M27 38a26 26 0 0 1 24-14m22 37a26 26 0 0 1-24 15',
  cursor: 'M20 10v69l18-15 12 24 12-6-12-24 25-1Z M30 33l26 20m23-31h14m-7-7v14 M69 34l6 6m12 10h8',
  tiles: 'M27 8 48 29 27 50 6 29Z M70 8 91 29 70 50 49 29Z M27 50 48 71 27 92 6 71Z M70 50 91 71 70 92 49 71Z M27 19l10 10-10 10-10-10Z M70 61l10 10-10 10-10-10Z',
  lens: 'M7 37c0-16 13-29 29-29s29 13 29 29-13 29-29 29S7 53 7 37Z M14 37a22 22 0 1 0 44 0a22 22 0 1 0-44 0 M56 61l26 28a7 7 0 0 0 10-10L66 51 M20 40a17 17 0 0 1 14-19',
  beacon: 'M32 72l11-32h14l11 32 M25 77h50v11H25Z M42 40V28h16v12 M51 20V6 M37 22l-8-9m35 9 8-9 M31 33H15m54 0h16 M36 61h28 M31 70h37',
  ripple: 'M7 50a43 43 0 1 0 86 0a43 43 0 1 0-86 0 M18 50a32 32 0 1 0 64 0a32 32 0 1 0-64 0 M30 50a20 20 0 1 0 40 0a20 20 0 1 0-40 0 M45 50a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
};

// Each cue gives its start in milliseconds, the visible letter count, and four grid rows.
// A dot leaves a tile empty. Icon keys a–l follow the drawing order above.
const introCues = [
  [285, 0, '......... ......... lecbhbfdi .ag.d...k'],
  [410, 0, '......... cblakehgc le..hbfd. .ag.d...k'],
  [555, 0, '......... e.cjbahgl cblakehgc l.g.d...k'],
  [665, 0, 'aegbcfhki e.cjbahgl c..a..h.c l.g.d...k'],
  [785, 0, 'aeg.c.hki e...bahgl c..a..h.c l...d....'],
  [925, 0, 'e...kbgdl ai...hgc. ..c.a...j lb..d....'],
  [1115, 0, 'kcb..fgli f...a...e .g..k...h l...d...a'],
  [1300, 0, 'e..b.jgai f..i.h..c l..k...b. a...d...k'],
  [1485, 0, 'kcijbfgla h...i.... ..e..a... b...d....'],
  [1650, 0, '.c..bfgla h...i.... ..e.....c b...d...k'],
  [1820, 0, '.c...fgla h......d. ..e.....c ....d....'],
  [2000, 0, '.c....gla .......d. ..e...... .........'],
  [2200, 0, '.....fgla .......d. ......... .........'],
  [2350, 1, '....bfgla ......... ......... .........'],
  [2560, 3, '.....fgla ......... ......... .........'],
  [2820, 5, '.......la ......... ......... .........'],
  [3050, 6, '........a ......... ......... .........'],
  [3190, 7, '......... ......... ......... .........'],
  [3320, 8, '......... ......... ......... .........'],
];

function startHeroIntro(overlay, title, onFinish) {
  const canvas = overlay.querySelector('canvas');
  const context = canvas.getContext('2d');
  const outline = overlay.querySelector('.intro__title');
  const skip = overlay.querySelector('button');

  if (!context) {
    onFinish(false);
    return () => {};
  }

  const paths = Object.values(introDrawings).map(path => new Path2D(path));
  const letters = Array.from(title, (character) => {
    const letter = document.createElement('span');
    letter.textContent = character;
    return letter;
  });
  outline.replaceChildren(...letters);

  const start = performance.now();
  const end = 3440;
  let width, height, frame;
  let drawnCue;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const resolution = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);
    context.strokeStyle = '#f3f1ed';
    context.lineJoin = 'round';
    context.lineCap = 'round';
    drawnCue = null;
  }

  function finish() {
    if (overlay.hidden) return;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    skip.removeEventListener('click', finish);
    const returnFocus = document.activeElement === skip;
    overlay.hidden = true;
    onFinish(returnFocus);
  }

  function drawCue([, visibleLetters, grid]) {
    const compact = width < 620;
    const cellWidth = width / (compact ? 5 : 9);
    const cellHeight = height / (compact ? 8 : 4);
    const scale = Math.min(cellWidth, cellHeight) * .96 / 100;
    context.clearRect(0, 0, width, height);

    grid.split(' ').forEach((row, rowIndex) => {
      Array.from(row).forEach((tile, columnIndex) => {
        if (tile === '.') return;
        const column = compact ? columnIndex % 5 : columnIndex;
        const rowNumber = compact ? rowIndex * 2 + Math.floor(columnIndex / 5) : rowIndex;
        const x = (column + 0.5) * cellWidth;
        const y = (rowNumber + 0.5) * cellHeight;

        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        context.translate(-50, -50);
        context.lineWidth = (compact ? 1 : 1.45) / scale;
        context.stroke(paths[tile.charCodeAt(0) - 97]);
        context.restore();
      });
    });

    letters.forEach((letter, index) => {
      letter.style.visibility = index < visibleLetters ? 'visible' : 'hidden';
    });
  }

  function draw(now) {
    const elapsed = now - start;
    if (elapsed >= end) {
      finish();
      return;
    }

    const cue = introCues.findLast(([time]) => time <= elapsed);
    if (cue && cue !== drawnCue) {
      drawCue(cue);
      drawnCue = cue;
    }
    frame = requestAnimationFrame(draw);
  }

  overlay.hidden = false;
  resize();
  window.addEventListener('resize', resize);
  skip.addEventListener('click', finish);
  frame = requestAnimationFrame(draw);
  return finish;
}
