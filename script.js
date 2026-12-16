/* Class Attendance — v2.0.0
   Vanilla JS. Records are kept in localStorage on this device. */

(function () {
  'use strict';

  var STORE_KEY = 'class-attendance-v1';
  var THEME_KEY = 'class-attendance-theme';

  var THEME_COLORS = { light: '#ffffff', dark: '#0c0c0d' };

  function $(id) { return document.getElementById(id); }

  function useIcon(svgEl, id) {
    var use = svgEl && svgEl.querySelector('use');
    if (use) use.setAttribute('href', '#' + id);
  }

  /* ---------- data ---------- */

  function uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function seedData() {
    return {
      students: [
        { id: uid(), name: 'Ananya Rao', roll: '01' },
        { id: uid(), name: 'Rahul Menon', roll: '02' },
        { id: uid(), name: 'Priya Nair', roll: '03' },
        { id: uid(), name: 'Arjun Patel', roll: '04' },
        { id: uid(), name: 'Sneha Kulkarni', roll: '05' }
      ],
      records: {}
    };
  }

  function loadData() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORE_KEY);
    } catch (e) {
      console.error('Storage is unavailable:', e);
      return seedData();
    }
    if (!raw) return seedData();

    var data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      console.error('Saved data could not be read:', e);
      return seedData();
    }
    if (!data || !Array.isArray(data.students)) return seedData();
    if (!data.records || typeof data.records !== 'object') data.records = {};
    return data;
  }

  var data = loadData();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Could not save:', e);
      setMsg('This browser blocked saving. Records will be lost on reload.', true);
    }
  }

  /* ---------- helpers ---------- */

  function todayISO() {
    var d = new Date();
    var local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function formatDate(iso) {
    var p = String(iso).split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function currentDate() {
    var input = $('date');
    return (input && input.value) || todayISO();
  }

  function dayRecord(date) {
    if (!data.records[date]) data.records[date] = {};
    return data.records[date];
  }

  function statusOf(date, id) {
    var rec = data.records[date];
    return rec ? rec[id] : undefined;
  }

  function counts(date) {
    var present = 0;
    var absent = 0;
    data.students.forEach(function (s) {
      var st = statusOf(date, s.id);
      if (st === 'present') present++;
      else if (st === 'absent') absent++;
    });
    var marked = present + absent;
    return {
      present: present,
      absent: absent,
      marked: marked,
      unmarked: data.students.length - marked,
      percent: marked ? Math.round((present / marked) * 100) : null
    };
  }

  function setMsg(text, isError) {
    var el = $('formMsg');
    if (!el) return;
    el.textContent = text || '';
    el.style.color = isError ? 'var(--ink)' : '';
  }

  function confirmAction(title, text, okLabel) {
    var dlg = $('confirmDialog');
    if (!dlg || typeof dlg.showModal !== 'function') {
      return Promise.resolve(window.confirm(title + '\n\n' + text));
    }
    $('confirmTitle').textContent = title;
    $('confirmText').textContent = text;
    $('confirmOk').textContent = okLabel || 'Confirm';
    dlg.returnValue = '';
    dlg.showModal();
    return new Promise(function (resolve) {
      dlg.addEventListener('close', function onClose() {
        dlg.removeEventListener('close', onClose);
        resolve(dlg.returnValue === 'ok');
      });
    });
  }

  /* ---------- theme ---------- */

  function applyTheme(theme) {
    var dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';

    var toggle = $('themeToggle');
    toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
    useIcon($('themeIcon'), dark ? 'i-sun' : 'i-moon');

    var meta = $('themeColor');
    if (meta) meta.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light);
  }

  function initTheme() {
    var theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    applyTheme(theme);

    $('themeToggle').addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        console.error('Theme preference could not be saved:', e);
      }
    });
  }

  /* ---------- mobile menu ---------- */

  function initMenu() {
    var burger = $('menuToggle');
    var links = $('navLinks');

    function setOpen(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      links.classList.toggle('is-open', open);
      useIcon($('menuIcon'), open ? 'i-close' : 'i-menu');
    }

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });

    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (burger.getAttribute('aria-expanded') !== 'true') return;
      if (e.target.closest('.nav')) return;
      setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 720) setOpen(false);
    });
  }

  /* ---------- rendering ---------- */

  function renderSummary() {
    var date = currentDate();
    var c = counts(date);

    $('statTotal').textContent = data.students.length;
    $('statPresent').textContent = c.present;
    $('statAbsent').textContent = c.absent;
    $('statPercent').textContent = c.percent === null ? '—' : c.percent + '%';

    $('registerSub').textContent = data.students.length === 0
      ? 'No students'
      : data.students.length + (data.students.length === 1 ? ' student' : ' students') +
        ' · ' + c.marked + ' marked';

    var note = '';
    if (data.students.length === 0) {
      note = 'Add a student to start marking.';
    } else if (c.marked === 0) {
      note = 'Nothing marked yet for ' + formatDate(date) + '.';
    } else if (c.unmarked > 0) {
      note = c.unmarked + ' of ' + data.students.length + ' not marked yet.';
    } else {
      note = 'All ' + data.students.length + ' marked for ' + formatDate(date) + '.';
    }
    $('dayNote').textContent = note;
  }

  function markButton(kind, pressed) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mark ' + kind;
    b.dataset.act = kind;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-' +
      (kind === 'present' ? 'check' : 'x') + '"></use></svg>' +
      (kind === 'present' ? 'Present' : 'Absent');
    return b;
  }

  function renderList() {
    var date = currentDate();
    var query = $('search').value.trim().toLowerCase();
    var list = $('list');
    list.textContent = '';

    var shown = data.students.filter(function (s) {
      if (!query) return true;
      return s.name.toLowerCase().indexOf(query) !== -1 ||
        String(s.roll || '').toLowerCase().indexOf(query) !== -1;
    });

    shown.forEach(function (s) {
      var status = statusOf(date, s.id);

      var li = document.createElement('li');
      li.className = 'row' + (status === 'absent' ? ' is-absent' : '');
      li.dataset.id = s.id;

      if (s.roll) {
        var roll = document.createElement('span');
        roll.className = 'roll';
        roll.textContent = '#' + s.roll;
        li.appendChild(roll);
      }

      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = s.name;
      li.appendChild(name);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'row-del';
      del.dataset.act = 'delete';
      del.setAttribute('aria-label', 'Remove ' + s.name);
      del.title = 'Remove student';
      del.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>';
      li.appendChild(del);

      var marks = document.createElement('div');
      marks.className = 'marks';
      marks.appendChild(markButton('present', status === 'present'));
      marks.appendChild(markButton('absent', status === 'absent'));
      li.appendChild(marks);

      list.appendChild(li);
    });

    var empty = $('empty');
    if (data.students.length === 0) {
      empty.hidden = false;
      empty.textContent = 'No students in the register yet. Add the first one below.';
    } else if (shown.length === 0) {
      empty.hidden = false;
      empty.textContent = 'No student matches “' + query + '”.';
    } else {
      empty.hidden = true;
      empty.textContent = '';
    }
  }

  function renderHistory() {
    var dates = Object.keys(data.records).filter(function (d) {
      return data.records[d] && Object.keys(data.records[d]).length > 0;
    }).sort().reverse();

    var body = $('historyBody');
    body.textContent = '';

    dates.forEach(function (date) {
      var c = counts(date);
      var tr = document.createElement('tr');
      tr.className = 'day-row';
      tr.dataset.date = date;

      var tdDate = document.createElement('td');
      tdDate.textContent = formatDate(date);

      var tdPresent = document.createElement('td');
      tdPresent.className = 'num';
      tdPresent.textContent = c.present;

      var tdAbsent = document.createElement('td');
      tdAbsent.className = 'num';
      tdAbsent.textContent = c.absent;

      var tdPct = document.createElement('td');
      var pill = document.createElement('span');
      pill.className = 'pill' + (c.percent !== null && c.percent < 75 ? ' low' : '');
      pill.textContent = c.percent === null ? '—' : c.percent + '%';
      tdPct.appendChild(pill);

      var tdOpen = document.createElement('td');
      var open = document.createElement('button');
      open.type = 'button';
      open.className = 'linkish';
      open.dataset.act = 'open-day';
      open.dataset.date = date;
      open.textContent = 'Open';
      tdOpen.appendChild(open);

      tr.appendChild(tdDate);
      tr.appendChild(tdPresent);
      tr.appendChild(tdAbsent);
      tr.appendChild(tdPct);
      tr.appendChild(tdOpen);
      body.appendChild(tr);
    });

    $('historyEmpty').hidden = dates.length > 0;
  }

  function render() {
    renderSummary();
    renderList();
    renderHistory();
  }

  /* ---------- actions ---------- */

  function setStatus(id, status) {
    var date = currentDate();
    var rec = dayRecord(date);
    if (rec[id] === status) delete rec[id];
    else rec[id] = status;
    if (Object.keys(rec).length === 0) delete data.records[date];
    save();
    render();
  }

  function removeStudent(id) {
    var student = data.students.find(function (s) { return s.id === id; });
    if (!student) return;

    confirmAction(
      'Remove student',
      student.name + ' will be removed from the register, along with every mark recorded for them.',
      'Remove'
    ).then(function (ok) {
      if (!ok) return;
      data.students = data.students.filter(function (s) { return s.id !== id; });
      Object.keys(data.records).forEach(function (date) {
        var rec = data.records[date];
        if (!rec) return;
        delete rec[id];
        if (Object.keys(rec).length === 0) delete data.records[date];
      });
      save();
      render();
      setMsg(student.name + ' removed.');
    });
  }

  function addStudent(name, roll) {
    name = name.trim().replace(/\s+/g, ' ');
    roll = roll.trim();
    if (!name) {
      setMsg('Enter a name first.', true);
      return false;
    }

    var duplicate = data.students.some(function (s) {
      return s.name.toLowerCase() === name.toLowerCase() && String(s.roll || '') === roll;
    });
    if (duplicate) {
      setMsg(name + ' is already in the register.', true);
      return false;
    }

    data.students.push({ id: uid(), name: name, roll: roll });
    save();
    render();
    setMsg(name + ' added.');
    return true;
  }

  function markAllPresent() {
    if (data.students.length === 0) {
      setMsg('Add a student first.', true);
      return;
    }
    var rec = dayRecord(currentDate());
    data.students.forEach(function (s) { rec[s.id] = 'present'; });
    save();
    render();
  }

  function clearDay() {
    var date = currentDate();
    if (!data.records[date]) {
      setMsg('Nothing to clear for ' + formatDate(date) + '.', true);
      return;
    }
    confirmAction('Clear day', 'Every mark for ' + formatDate(date) + ' will be removed.', 'Clear')
      .then(function (ok) {
        if (!ok) return;
        delete data.records[date];
        save();
        render();
      });
  }

  function exportCsv() {
    var dates = Object.keys(data.records).filter(function (d) {
      return data.records[d] && Object.keys(data.records[d]).length > 0;
    }).sort();

    if (dates.length === 0) {
      setMsg('Nothing to export yet.', true);
      return;
    }

    function cell(value) {
      var s = String(value == null ? '' : value);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }

    var rows = ['Date,Name,Roll,Status'];
    dates.forEach(function (date) {
      data.students.forEach(function (s) {
        var st = statusOf(date, s.id);
        if (!st) return;
        rows.push([date, cell(s.name), cell(s.roll), st].join(','));
      });
    });

    var blob = new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'attendance-' + todayISO() + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setMsg('CSV downloaded.');
  }

  /* ---------- wiring ---------- */

  function init() {
    initTheme();
    initMenu();

    var dateInput = $('date');
    dateInput.value = todayISO();
    dateInput.addEventListener('change', function () {
      if (!dateInput.value) dateInput.value = todayISO();
      render();
    });

    $('search').addEventListener('input', renderList);

    $('list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var row = btn.closest('.row');
      if (!row) return;
      var id = row.dataset.id;
      if (btn.dataset.act === 'present') setStatus(id, 'present');
      else if (btn.dataset.act === 'absent') setStatus(id, 'absent');
      else if (btn.dataset.act === 'delete') removeStudent(id);
    });

    $('addForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (addStudent($('newName').value, $('newRoll').value)) {
        $('newName').value = '';
        $('newRoll').value = '';
        $('newName').focus();
      }
    });

    $('markAll').addEventListener('click', markAllPresent);
    $('clearDay').addEventListener('click', clearDay);
    $('exportCsv').addEventListener('click', exportCsv);

    $('historyBody').addEventListener('click', function (e) {
      var row = e.target.closest('tr.day-row');
      if (!row || !row.dataset.date) return;
      dateInput.value = row.dataset.date;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
