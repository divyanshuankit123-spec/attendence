/* Attendance Register — v1.0.0
   Vanilla JS. Data lives in localStorage under STORE_KEY. */

(function () {
  'use strict';

  var STORE_KEY = 'attendance-register-v1';

  /* ---------- storage ---------- */

  function uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function seed() {
    var names = [
      ['Ananya Rao', '01'],
      ['Rahul Menon', '02'],
      ['Priya Nair', '03'],
      ['Arjun Patel', '04'],
      ['Sneha Kulkarni', '05']
    ];
    return {
      students: names.map(function (n) {
        return { id: uid(), name: n[0], roll: n[1] };
      }),
      records: {}
    };
  }

  function load() {
    var raw;
    try {
      raw = localStorage.getItem(STORE_KEY);
    } catch (e) {
      console.error('localStorage is not available:', e);
      return seed();
    }
    if (!raw) return seed();

    var data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      console.error('Saved data was unreadable, starting fresh:', e);
      return seed();
    }
    if (!data || !Array.isArray(data.students)) return seed();
    if (!data.records || typeof data.records !== 'object') data.records = {};
    return data;
  }

  var data = load();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Could not save to this browser:', e);
      setFormMsg('Could not save — this browser is blocking storage.', true);
    }
  }

  /* ---------- helpers ---------- */

  function $(id) { return document.getElementById(id); }

  function todayISO() {
    var d = new Date();
    var local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function prettyDate(iso) {
    var parts = iso.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function dayRecord(date) {
    return (data.records[date] = data.records[date] || {});
  }

  function statusOf(date, id) {
    var rec = data.records[date];
    return rec ? rec[id] : undefined;
  }

  function countsFor(date) {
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

  function setFormMsg(text, isError) {
    var msg = $('formMsg');
    msg.textContent = text || '';
    msg.className = 'form-msg' + (isError ? ' error' : '');
  }

  function currentDate() {
    return $('date').value || todayISO();
  }

  /* ---------- rendering ---------- */

  function renderStats() {
    var date = currentDate();
    var c = countsFor(date);
    $('statTotal').textContent = data.students.length;
    $('statPresent').textContent = c.present;
    $('statAbsent').textContent = c.absent;
    $('statPercent').textContent = c.percent === null ? '—' : c.percent + '%';

    var hint = '';
    if (data.students.length === 0) {
      hint = '';
    } else if (c.marked === 0) {
      hint = 'Nobody marked yet for ' + prettyDate(date) + '.';
    } else if (c.unmarked > 0) {
      hint = c.unmarked + ' of ' + data.students.length + ' still not marked.';
    } else {
      hint = 'All ' + data.students.length + ' marked for ' + prettyDate(date) + '.';
    }
    $('unmarkedHint').textContent = hint;
  }

  function renderList() {
    var date = currentDate();
    var q = $('search').value.trim().toLowerCase();
    var list = $('list');
    list.textContent = '';

    var shown = data.students.filter(function (s) {
      if (!q) return true;
      return s.name.toLowerCase().indexOf(q) !== -1 || (s.roll || '').toLowerCase().indexOf(q) !== -1;
    });

    shown.forEach(function (s) {
      var status = statusOf(date, s.id);

      var li = document.createElement('li');
      li.className = 'row';
      li.dataset.id = s.id;

      var who = document.createElement('div');
      who.className = 'who';
      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = s.name;
      who.appendChild(name);
      if (s.roll) {
        var roll = document.createElement('span');
        roll.className = 'roll';
        roll.textContent = 'Roll ' + s.roll;
        who.appendChild(roll);
      }

      var chips = document.createElement('div');
      chips.className = 'chips';
      chips.appendChild(chip('present', 'Present', status === 'present'));
      chips.appendChild(chip('absent', 'Absent', status === 'absent'));

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.dataset.act = 'delete';
      del.setAttribute('aria-label', 'Remove ' + s.name);
      del.title = 'Remove student';
      del.textContent = '×';

      li.appendChild(who);
      li.appendChild(chips);
      li.appendChild(del);
      list.appendChild(li);
    });

    var nothing = data.students.length === 0;
    $('empty').hidden = !nothing;
    $('empty').textContent = nothing
      ? 'No students yet. Add the first one below.'
      : 'No student matches "' + q + '".';
    if (!nothing && shown.length === 0) $('empty').hidden = false;
  }

  function chip(kind, label, pressed) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip ' + (kind === 'present' ? 'p' : 'a');
    b.dataset.act = kind;
    b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    return b;
  }

  function renderHistory() {
    var dates = Object.keys(data.records).filter(function (d) {
      var rec = data.records[d];
      return rec && Object.keys(rec).length > 0;
    }).sort().reverse();

    var body = $('historyBody');
    body.textContent = '';

    dates.forEach(function (date) {
      var c = countsFor(date);
      var tr = document.createElement('tr');
      tr.className = 'dayrow';
      tr.dataset.date = date;

      var tdDate = document.createElement('td');
      tdDate.textContent = prettyDate(date);

      var tdP = document.createElement('td');
      tdP.className = 'num';
      tdP.textContent = c.present;

      var tdA = document.createElement('td');
      tdA.className = 'num';
      tdA.textContent = c.absent;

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
      tr.appendChild(tdP);
      tr.appendChild(tdA);
      tr.appendChild(tdPct);
      tr.appendChild(tdOpen);
      body.appendChild(tr);
    });

    $('historyEmpty').hidden = dates.length > 0;
  }

  function renderAll() {
    renderStats();
    renderList();
    renderHistory();
  }

  /* ---------- actions ---------- */

  function setStatus(id, status) {
    var date = currentDate();
    var rec = dayRecord(date);
    if (rec[id] === status) {
      delete rec[id];
    } else {
      rec[id] = status;
    }
    if (Object.keys(rec).length === 0) delete data.records[date];
    save();
    renderAll();
  }

  function removeStudent(id) {
    var student = data.students.find(function (s) { return s.id === id; });
    if (!student) return;
    if (!window.confirm('Remove ' + student.name + ' from the register? Their past marks are deleted too.')) return;

    data.students = data.students.filter(function (s) { return s.id !== id; });
    Object.keys(data.records).forEach(function (date) {
      var rec = data.records[date];
      if (rec && rec[id]) delete rec[id];
      if (rec && Object.keys(rec).length === 0) delete data.records[date];
    });
    save();
    renderAll();
    setFormMsg(student.name + ' removed.');
  }

  function addStudent(name, roll) {
    name = name.trim().replace(/\s+/g, ' ');
    roll = roll.trim();
    if (!name) return;

    var dupe = data.students.some(function (s) {
      return s.name.toLowerCase() === name.toLowerCase() && (s.roll || '') === roll;
    });
    if (dupe) {
      setFormMsg(name + ' is already in the register.', true);
      return;
    }

    data.students.push({ id: uid(), name: name, roll: roll });
    save();
    renderAll();
    setFormMsg(name + ' added.');
  }

  function markAllPresent() {
    if (data.students.length === 0) {
      setFormMsg('Add a student first.', true);
      return;
    }
    var rec = dayRecord(currentDate());
    data.students.forEach(function (s) { rec[s.id] = 'present'; });
    save();
    renderAll();
  }

  function clearDay() {
    var date = currentDate();
    if (!data.records[date]) return;
    if (!window.confirm('Clear every mark for ' + prettyDate(date) + '?')) return;
    delete data.records[date];
    save();
    renderAll();
  }

  function exportCsv() {
    var dates = Object.keys(data.records).filter(function (d) {
      return data.records[d] && Object.keys(data.records[d]).length > 0;
    }).sort();

    if (dates.length === 0) {
      setFormMsg('Nothing to export yet — mark someone first.', true);
      return;
    }

    function cell(v) {
      var s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }

    var lines = ['Date,Name,Roll,Status'];
    dates.forEach(function (date) {
      data.students.forEach(function (s) {
        var st = statusOf(date, s.id);
        if (!st) return;
        lines.push([date, cell(s.name), cell(s.roll), st].join(','));
      });
    });

    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'attendance-' + todayISO() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFormMsg('CSV downloaded.');
  }

  /* ---------- wiring ---------- */

  function init() {
    var dateInput = $('date');
    dateInput.value = todayISO();

    dateInput.addEventListener('change', function () {
      if (!dateInput.value) dateInput.value = todayISO();
      renderAll();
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
      addStudent($('newName').value, $('newRoll').value);
      $('newName').value = '';
      $('newRoll').value = '';
      $('newName').focus();
    });

    $('markAll').addEventListener('click', markAllPresent);
    $('clearDay').addEventListener('click', clearDay);
    $('exportCsv').addEventListener('click', exportCsv);

    $('historyBody').addEventListener('click', function (e) {
      var row = e.target.closest('tr.dayrow');
      if (!row || !row.dataset.date) return;
      dateInput.value = row.dataset.date;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
