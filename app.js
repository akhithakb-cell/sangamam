/* Sangamam shared data, rules and helpers. Data is kept in localStorage (demo); replace with Fetch calls to an API later. */

const $ = s => document.querySelector(s);
const P = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = n => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(19, 0, 0, 0);
    return d.toISOString();
};
const inr = n => n ? '₹' + n.toLocaleString('en-IN') : 'Free';
const fmt = i => new Date(i).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const OWN = 'org@demo.test';
const tm = i => new Date(i).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
const CAT = {
    Music: ['#6D3BF0', '🎵', '#EEE9FF'],
    Comedy: ['#F58A07', '😄', '#FFF1DD'],
    Theatre: ['#E5254B', '🎭', '#FFE6EB'],
    Sports: ['#12A36B', '⚽', '#DDF6EC'],
    Workshops: ['#3B6DF0', '🖥️', '#E6EDFF'],
    Family: ['#8B45E8', '👨‍👩‍👧', '#F1E8FF'],
    Arts: ['#12A9C4', '🎨', '#DDF5FA'],
    Business: ['#F2701D', '💼', '#FFEBDD']
};
const mk = (id, title, cat, city, venue, d, icon, h, desc, types, feat, dur = 3) => {
    const date = typeof d === 'number' ? day(d) : new Date(d).toISOString();
    return {
        id,
        title,
        cat,
        city,
        venue,
        date,
        end: new Date(+new Date(date) + dur * 36e5).toISOString(),
        icon,
        h,
        org: 'Harbour Events',
        owner: OWN,
        desc,
        status: 'published',
        feat,
        rules: 'Carry a valid ID. Entry closes 30 minutes after start. Tickets are single-use.',
        types: types.map((t, i) => ({ id: id + '-' + i, name: t[0], price: t[1], cap: t[2], base: t[3] }))
    };
};
let S;
try {
    S = JSON.parse(localStorage.getItem('sg1'));
}
catch (e) {
}
if (!S)
    S = {
        me: null,
        cart: null,
        tickets: [],
        cats: Object.keys(CAT),
        users: [
            { name: 'Asha', email: 'asha@demo.test', pw: 'attendee123', role: 'attendee' },
            { name: 'Harbour Events', email: OWN, pw: 'organizer123', role: 'organizer' },
            { name: 'Ravi', email: 'gate@demo.test', pw: 'gate123', role: 'gate' },
            { name: 'Admin', email: 'admin@demo.test', pw: 'admin123', role: 'admin' }
        ],
        events: [
            mk(1, 'Live Music Fest 2025', 'Music', 'Kozhikode', 'Calicut Beach', '2026-10-25T18:00', '🎸', 270, 'An open-air night of live bands on the beachfront.', [['General', 499, 500, 180], ['VIP', 1499, 60, 20]], 1, 5),
            mk(2, 'Stand Up Comedy Night', 'Comedy', 'Kochi', 'Le Meridien', '2026-11-02T19:00', '🎤', 30, 'Four comics, three hours of laughs.', [['Standard', 299, 150, 90]], 1),
            mk(3, 'Malayalam Theatre Festival', 'Theatre', 'Ernakulam', 'Gokulam Park', '2026-11-08T17:00', '🎭', 350, 'Plays from leading Malayalam theatre groups.', [['Standard', 199, 300, 120]], 1, 4),
            mk(4, 'Kerala Blasters vs Bengaluru FC', 'Sports', 'Kochi', 'Jawaharlal Nehru Stadium', '2026-11-15T19:30', '⚽', 150, 'League football under the floodlights.', [['Gallery', 700, 2000, 1200]], 1),
            mk(5, 'Art & Craft Workshop', 'Workshops', 'Kochi', 'The Arts Village', '2026-11-20T10:00', '🎨', 215, 'Hands-on art session, materials included.', [['Seat', 599, 40, 22]], 1)
        ]
    };
const save = () => {
    try {
        localStorage.setItem('sg1', JSON.stringify(S));
    }
    catch (e) {
    }
};
if (!S.events.some(e => e.cat === 'Family')) {
    let n = Math.max(...S.events.map(e => e.id));
    S.events.push(mk(++n, 'Kids Magic Carnival', 'Family', 'Kochi', 'Marine Drive Ground', '2026-11-22T16:00', '🎪', 290, 'Magic acts, face painting and games for the whole family.', [['Child', 249, 200, 60], ['Family pack (4)', 799, 80, 25]], 1, 4), mk(++n, 'Puppet & Storytelling Show', 'Family', 'Thiruvananthapuram', 'Kanakakunnu Palace', '2026-11-29T11:00', '🧸', 330, 'Traditional puppetry and Malayalam folk tales for kids.', [['Entry', 199, 150, 40]], 0, 2));
    if (!S.cats.includes('Family'))
        S.cats.push('Family');
    save();
}
const sold = t => t.base + S.tickets.filter(x => x.tid === t.id && x.status !== 'cancelled').length;
const left = t => t.cap - sold(t);
const evLeft = e => e.types.reduce((a, t) => a + left(t), 0);
const minP = e => Math.min(...e.types.map(t => t.price));
const ev = id => S.events.find(e => e.id == id);
const pub = () => S.events.filter(e => e.status === 'published');
const tinfo = t => {
    const e = ev(t.eid);
    return { e, ty: e.types.find(x => x.id === t.tid) };
};
/* Business rule: unique ticket identifier */
const newCode = () => {
    let c;
    do {
        const a = new Uint8Array(6);
        crypto.getRandomValues(a);
        c = 'SG-' + [...a].map(x => x.toString(36).toUpperCase().padStart(2, '0')).join('');
    } while (S.tickets.some(t => t.code === c));
    return c;
};
const NAV = {
    guest: [
        ['index.html', 'Home'],
        ['events.html', 'Events'],
        ['index.html#categories', 'Categories'],
        ['tickets.html', 'My Tickets'],
        ['organizer.html', 'Organizer']
    ],
    organizer: [['index.html', 'Home'], ['events.html', 'Events'], ['organizer.html', 'Dashboard']],
    gate: [['gate.html', 'Check-in']],
    admin: [['admin.html', 'Dashboard'], ['admin.html#analytics', 'Analytics']]
};
NAV.attendee = NAV.guest;
function shell(t) {
    document.title = 'Sangamam – ' + t;
    const r = S.me ? S.me.role : 'guest';
    const pg = location.pathname.split('/').pop() || 'index.html';
    const n = S.cart ? Object.values(S.cart.q).reduce((a, b) => a + b, 0) : 0;
    $('#hd').innerHTML = (S.me ? `<button class="lg" onclick="logout()" title="Log out">👤 ${esc(S.me.name)} · Log out</button>` : '<a class="lg" href="login.html">👤 Login</a>') + `<a class="logo" href="index.html"><span class="lm">🎟️</span><span><b>Sangamam</b></span></a><nav>${NAV[r].map(a => `<a href="${a[0]}" class="${pg === a[0] ? 'on' : ''}">${a[1]}</a>`).join('')}</nav>${S.me ? `<button class="ic nb" onclick="showNotes()" aria-label="Notifications">🔔<i>${(S.notes || []).filter(n => n.to === S.me.email && !n.read).length}</i></button>` : ''}<a class="ic" href="events.html" aria-label="Search">🔍</a><a class="ic" href="checkout.html" aria-label="Cart">🛒<i>${n}</i></a>`;
}
function logout() {
    S.me = null;
    save();
    location = 'index.html';
}
function guard(role) {
    if (S.me && S.me.role === role)
        return true;
    location = 'login.html?next=' + encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search);
    return false;
}
function drawQR(el, t, s) {
    if (!window.QRCode) {
        el.textContent = t;
        return;
    }
    new QRCode(el, { text: t, width: s, height: s, correctLevel: QRCode.CorrectLevel.M });
}
const qrAll = () => document.querySelectorAll('[data-q]:empty').forEach(el => drawQR(el, el.dataset.q, 150));
const card = e => {
    const c = CAT[e.cat] || ['#4B2CD6', '🎟️', '#EEE9FF'];
    const d = new Date(e.date);
    return `<a class="ec" href="event.html?id=${e.id}"><div class="ei" style="--h:${e.h}"><span class="big">${e.icon}</span><span class="db" style="background:${c[0]}"><small>${d.toLocaleString('en', { month: 'short' }).toUpperCase()}</small>${d.getDate()}</span><span class="hr">♡</span></div>
<div class="eb">
    <h3>${esc(e.title)}</h3><span class="cp" style="background:${c[2]};color:${c[0]}">${c[1]} ${esc(e.cat)}</span>
    <p class="m">📍 ${esc(e.venue)}, ${esc(e.city)}</p>
    <p class="m">🕒 ${tm(e.date)} – ${tm(e.end || e.date)}</p>
    <div class="ft"><b style="color:var(--acc)">${inr(minP(e))} onwards</b><span class="${evLeft(e) ? '' : 'warn'}">${evLeft(e) ? '→' : 'Sold out'}</span></div></div></a>`;
};
const tcard = (t, cancel) => {
    const { e, ty } = tinfo(t);
    return `<div class="panel tick">
    <div>
        <h3>${esc(e.title)}</h3>
        <p class="m">${fmt(e.date)} · ${esc(e.venue)}, ${esc(e.city)}</p>
        <p>${esc(ty.name)} · ${esc(t.name)} <span class="pill ${t.status}">${t.status.replace('_', ' ')}</span></p>
        <p class="code">${t.code}</p>
        <p class="m">Booking ${t.bid}${t.at ? ' · Checked in ' + fmt(t.at) : ''}</p>${cancel && t.status === 'confirmed' ? `<button class="btn alt" onclick="cancelT('${t.code}')">Cancel ticket</button>` : ''}</div>${t.status === 'cancelled' ? '<p class="m">QR disabled</p>' : `<div class="qr" data-q="${t.code}"></div>`}</div>`;
};
/* Business rule: cancelling changes status and releases capacity (sold() ignores cancelled); checked-in tickets can't be cancelled */
function cancelT(c) {
    const t = S.tickets.find(x => x.code === c);
    if (!t || t.status !== 'confirmed')
        return;
    if (!confirm('Cancel this ticket? The seat goes back on sale.'))
        return;
    t.status = 'cancelled';
    notify(t.owner, 'Ticket ' + t.code + ' was cancelled and the seat released.');
    notify(ev(t.eid).owner, 'A ticket for ' + ev(t.eid).title + ' was cancelled (' + t.code + ').');
    save();
    toast('Ticket cancelled. Seat released.');
    window.draw && draw();
}
/* ---- Notifications: stored per user in S.notes; bell in header; toast for instant feedback ---- */
function toast(msg) {
    let t = $('#toast');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toast';
        t.setAttribute('role', 'status');
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'show';
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.className = '', 3500);
}
function notify(email, msg) {
    S.notes = S.notes || [];
    S.notes.push({ to: email, msg, at: new Date().toISOString(), read: 0 });
    save();
}
function showNotes() {
    let p = $('#np');
    if (p) {
        p.remove();
        return;
    }
    const L = (S.notes || []).filter(n => n.to === S.me.email).reverse();
    p = document.createElement('div');
    p.id = 'np';
    p.innerHTML = '<b>Notifications</b>' + (L.length ? L.map(n => `<div class="row"><span>${esc(n.msg)}<div class="m">${fmt(n.at)}</div></span></div>`).join('') : '<p class="m">Nothing yet.</p>');
    $('#hd').appendChild(p);
    L.forEach(n => n.read = 1);
    save();
    const b = document.querySelector('.nb i');
    if (b)
        b.textContent = '0';
}
/* ---- Exports: CSV download (opens in Excel/Sheets); guards against formula injection ---- */
function exportCSV(name, rows) {
    const q = v => {
        v = String(v ?? '');
        if (/^[=+\-@]/.test(v))
            v = "'" + v;
        return '"' + v.replace(/"/g, '""') + '"';
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
    toast('Exported ' + name);
}
const ticketRows = T => [
    ['Code', 'Event', 'Type', 'Name', 'Email', 'Status', 'Booking', 'Price', 'Checked in at'],
    ...T.map(t => {
        const i = tinfo(t);
        return [t.code, i.e.title, i.ty.name, t.name, t.email, t.status, t.bid, t.price, t.at || ''];
    })
];
/* ---- Charts: dependency-free SVG ---- */
function barChart(data) {
    const w = 560;
    const h = 200;
    const m = 10;
    const mx = Math.max(1, ...data.map(d => d[1]));
    const bw = (w - m) / data.length;
    return `<svg viewBox="0 0 ${w} ${h + 40}" role="img" aria-label="Sales by event" style="width:100%">${data.map((d, i) => {
        const bh = d[1] / mx * h;
        const x = m + i * bw + bw / 2;
        return `<rect x="${m + i * bw + 10}" y="${h - bh + 14}" width="${bw - 20}" height="${bh}" rx="6" fill="var(--acc)"/>
        <text x="${x}" y="${h - bh + 9}" text-anchor="middle" font-size="11" fill="currentColor">${inr(d[1])}</text>
        <text x="${x}" y="${h + 32}" text-anchor="middle" font-size="11" fill="currentColor">${esc(d[0].slice(0, 11))}</text>`;
    }).join('')}</svg>`;
}
function donut(parts) {
    const T = parts.reduce((a, p) => a + p[1], 0) || 1;
    let o = 25;
    return `<svg viewBox="0 0 42 42" role="img" aria-label="Capacity" style="width:170px"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--line)" stroke-width="6"/>${parts.map(p => {
        const l = p[1] / T * 100;
        const s = `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${p[2]}" stroke-width="6" stroke-dasharray="${l} ${100 - l}" stroke-dashoffset="${o}"/>`;
        o -= l;
        return s;
    }).join('')}</svg>`;
}
