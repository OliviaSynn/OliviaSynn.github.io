// The kitchen: pick Food (projects) or Drinks (experience), pick a dish from the row, and the stage shows it:
// its name and description, its picture in the arch, the card with where it was made and the skills used
// (the "extras"), and the full recipe underneath. Everything comes from the <template id="item-..."> blocks
// in pages/kitchen.html. kitchen.html#esg opens that dish; #food or #drinks opens that menu.
(function () {
    var kitchen = document.getElementById('kitchen');
    if (!kitchen) return;

    var KINDS = {
        food: {
            served: [['Uni', 'fa-graduation-cap'], ['Client', 'fa-handshake'], ['Internship', 'fa-briefcase']],
            servedLabel: 'Made for', cardTitle: 'On this plate', read: 'Read the full recipe', recipe: 'The recipe',
            note: 'Fresh from<br>the kitchen', back: '../index.html#menu', bar: 'Projects', rowLabel: 'Pick a dish'
        },
        drink: {
            served: [['Internship', 'fa-briefcase'], ['Teaching', 'fa-chalkboard-user'], ['Leadership', 'fa-people-group']],
            servedLabel: 'Role', cardTitle: 'In this cup', read: 'See the details', recipe: 'The details',
            note: 'Good things<br>in a cup', back: '../index.html#experience', bar: 'Experience', rowLabel: 'Pick a drink'
        }
    };

    var items = Array.prototype.map.call(document.querySelectorAll('template[id^="item-"]'), function (tpl) {
        var d = tpl.dataset;
        return { id: tpl.id.slice(5), kind: d.kind, name: d.name, short: d.short, when: d.when, served: d.served,
                 pic: d.pic, img: d.img, pick: d.pick, now: 'now' in d, tpl: tpl };
    });
    function list(kind) { return items.filter(function (it) { return it.kind === kind; }); }
    function find(id) { return items.filter(function (it) { return it.id === id; })[0]; }

    var $ = function (id) { return document.getElementById(id); };
    var tabs = kitchen.querySelectorAll('.k-tabs [role="tab"]');
    var current = null;

    // the picture: the real one when there is one, otherwise the plate (or glass) with a note of what goes there
    function picture(it, small) {
        if (it.img) return '<img src="' + it.img + '" alt="">';
        var shape = it.kind === 'food' ? 'plate' : 'glass';
        return '<span class="' + shape + (small ? ' small' : '') + '">' + (small ? '' : '<span>picture: ' + it.pic + '</span>') + '</span>';
    }

    function show(it, focusRow) {
        current = it;
        var k = KINDS[it.kind];
        var tpl = it.tpl.content;
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.kind === it.kind ? 'true' : 'false'); });

        $('kKicker').textContent = it.pick || (it.now ? 'Now pouring' : it.kind === 'food' ? 'On the menu' : 'From the bar');
        $('kName').textContent = it.name;
        $('kWhat').textContent = it.short;
        $('kDesc').textContent = tpl.querySelector('.i-desc').textContent;
        $('kWhen').textContent = it.when + ' \u00b7 ' + it.served;
        $('kRead').querySelector('span').textContent = k.read;
        $('kPic').innerHTML = picture(it);
        $('kNote').innerHTML = k.note;
        $('kCardTitle').textContent = k.cardTitle;
        $('kServedLabel').textContent = k.servedLabel;
        $('kServed').innerHTML = k.served.map(function (s) {
            var on = s[0] === it.served;
            return '<li' + (on ? ' class="on" aria-current="true"' : '') + '><i class="fas ' + s[1] + '"></i>' + s[0] + '</li>';
        }).join('');
        $('kExtras').innerHTML = '';
        tpl.querySelectorAll('.i-extras li').forEach(function (li) {
            var row = document.createElement('li');
            row.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i>';
            row.appendChild(document.createTextNode(li.textContent));
            $('kExtras').appendChild(row);
        });
        $('kRecipeTitle').textContent = k.recipe;
        $('kRecipe').innerHTML = '';
        $('kRecipe').appendChild(tpl.querySelector('.i-recipe').cloneNode(true));

        // the row of dishes (or drinks) for this menu
        var row = $('kRow');
        row.setAttribute('aria-label', k.rowLabel);
        if (row.dataset.kind !== it.kind) {
            row.dataset.kind = it.kind;
            row.innerHTML = list(it.kind).map(function (o) {
                return '<a href="#' + o.id + '" data-id="' + o.id + '"><span class="r-pic">' + picture(o, true) + '</span>' +
                       '<b></b><small>' + o.when.replace(/&ndash;/g, '\u2013') + '</small></a>';
            }).join('');
            row.querySelectorAll('a').forEach(function (a) { a.querySelector('b').textContent = find(a.dataset.id).name; });
        }
        row.querySelectorAll('a').forEach(function (a) {
            var on = a.dataset.id === it.id;
            a.classList.toggle('on', on);
            if (on) { a.setAttribute('aria-current', 'true'); if (focusRow) a.focus(); } else a.removeAttribute('aria-current');
        });
        var onRow = row.querySelector('a.on');
        if (onRow && row.scrollWidth > row.clientWidth) row.scrollTo({ left: onRow.offsetLeft - (row.clientWidth - onRow.offsetWidth) / 2, behavior: 'smooth' });

        // the bar and the back link follow the menu you're in
        $('kBack').href = k.back;
        document.querySelectorAll('.topbar nav a').forEach(function (a) {
            a.setAttribute('aria-current', a.textContent.trim() === k.bar ? 'page' : 'false');
        });
        document.title = it.name + ' | The kitchen | Olivia\'s Coffeehouse';
        history.replaceState(null, '', '#' + it.id);
        kitchen.classList.remove('swap'); void kitchen.offsetWidth; kitchen.classList.add('swap');
    }

    function step(by) {
        var l = list(current.kind);
        show(l[(l.indexOf(current) + by + l.length) % l.length]);
    }
    $('kPrev').addEventListener('click', function () { step(-1); });
    $('kNext').addEventListener('click', function () { step(1); });
    tabs.forEach(function (t) {
        t.addEventListener('click', function () {
            if (current.kind === t.dataset.kind) return;
            show(first(t.dataset.kind));
        });
    });
    // the newest drink is the one you see first; for food it's the chef's pick (the first on the menu)
    function first(kind) { var l = list(kind); return kind === 'drink' ? l[l.length - 1] : l[0]; }

    // any link to a dish on this page (the row, "On the food menu" links): show it and go back up to the stage
    kitchen.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (!a) return;
        var it = find(a.getAttribute('href').slice(1));
        if (!it) return;                            // e.g. "#recipe": an ordinary jump down the page
        e.preventDefault();
        var fromRow = !!a.closest('.k-row');
        show(it, fromRow);
        if (!fromRow) $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    // arrow keys move along the row
    $('kRow').addEventListener('keydown', function (e) {
        var by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        var l = list(current.kind);
        show(l[(l.indexOf(current) + by + l.length) % l.length], true);
    });

    // arriving: kitchen.html#esg, #drinks, #food, or nothing (the chef's pick)
    var want = location.hash.slice(1);
    show(find(want) || first(want === 'drinks' ? 'drink' : 'food'));
})();
