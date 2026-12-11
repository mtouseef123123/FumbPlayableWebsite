'use strict';

const get = id => document.getElementById(id);
const groups = games.map(game => ({ ...game, builds: playables.filter(build => build.game === game.id) }))
    .filter(game => game.builds.length);
const game = groups.find(item => item.id === new URLSearchParams(location.search).get('game'));
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' });

function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
}

function link(text, href, className) {
    const element = node('a', text, className);
    element.href = href;
    return element;
}

function route(path, params) {
    const url = new URL(path, location.href);
    url.search = new URLSearchParams(params);
    return url.href;
}

function preview(build, phoneOnly = false) {
    return route('playables/index.html', phoneOnly ? { game: build.id, view: 'play' } : { game: build.id });
}

function settingsUrl(build) {
    return route('editor/', { game: build.id, file: playableSettingsBuilds.get(build.id) });
}

function gameUrl(item) {
    return route('./', { game: item.id });
}

function dateNode(date) {
    if (!Number.isFinite(Date.parse(date))) return node('span', '—');
    const time = node('time', dateFormat.format(new Date(date)));
    time.dateTime = date;
    return time;
}

function timestamp(date) {
    const value = Date.parse(date);
    return Number.isFinite(value) ? value : Number.MIN_SAFE_INTEGER;
}

function latest(item) {
    return item.builds.reduce((date, build) => timestamp(build.addedAt) > timestamp(date) ? build.addedAt : date, undefined);
}

let toastTimer;
async function copy(text) {
    try {
        await navigator.clipboard.writeText(text);
        get('toast').textContent = 'Link copied';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { get('toast').textContent = ''; }, 2000);
    } catch {
        window.prompt('Copy this link', text);
    }
}

function action(text, handler) {
    const button = node('button', text, 'button');
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
}

function phoneDialog(build) {
    const url = preview(build, true);
    get('phone-link').href = url;
    get('phone-name').textContent = build.title;
    get('phone-qr').src = 'https://api.qrserver.com/v1/create-qr-code/?size=448x448&data=' + encodeURIComponent(url);
    get('phone-copy').onclick = () => copy(url);
    get('phone-dialog').showModal();
}

function gameArt(item, className) {
    if (!item.cover) {
        const artwork = node('div', item.name, className + ' fallback-art');
        artwork.setAttribute('aria-hidden', 'true');
        return artwork;
    }
    const image = node('img', '', className);
    image.src = 'covers/' + item.cover;
    image.alt = '';
    image.draggable = false;
    return image;
}

function renderFeatured(item) {
    if (!item?.cover) return;
    const featured = get('featured');
    featured.hidden = false;
    featured.className = 'featured';
    const hero = node('div', '', 'featured-content');
    const title = node('h2', item.name);
    const build = item.builds[0];
    hero.append(node('p', 'Featured playable', 'feature-label'), title,
        link('Play now', preview(build, true), 'button primary'),
        link('View build', gameUrl(item), 'feature-link'));
    const picture = gameArt(item, 'featured-art');
    picture.fetchPriority = 'high';
    featured.append(hero, picture);
}

function renderGames(items) {
    const grid = node('div', '', 'game-grid');
    for (const item of items) {
        const card = node('article', '', 'game-card');
        const gameLink = link('', gameUrl(item), 'game-card-link');
        const picture = gameArt(item, 'game-art');
        if (item.cover) picture.loading = 'lazy';
        const caption = node('div', '', 'game-caption');
        caption.append(node('h2', item.name), node('p', item.builds.length + (item.builds.length === 1 ? ' build' : ' builds')));
        gameLink.append(picture, caption);
        card.append(gameLink);
        const editable = item.builds.filter(build => playableSettingsBuilds.has(build.id));
        if (editable.length) {
            const edit = link('Edit settings', editable.length === 1 ? settingsUrl(editable[0]) : gameUrl(item), 'button primary quick-edit');
            edit.setAttribute('aria-label', 'Edit ' + item.name + ' settings');
            card.append(edit);
        }
        grid.append(card);
    }
    return grid;
}

let activeBuild = null;
const libraryPreviewLoader = game && PlayableLoading.attach(get('game-preview-frame'));
function showBuild(build) {
    if (activeBuild === build) return;
    activeBuild = build;
    const frame = get('game-preview-frame');
    const file = playableSettingsBuilds.get(build.id) || 'playable.html';
    libraryPreviewLoader.navigate(new URL('playables/' + encodeURIComponent(build.id) + '/' + file, location.href).href);
    frame.title = build.title + ' preview';
    get('game-preview-title').textContent = build.title;
    for (const button of document.querySelectorAll('[data-preview-build]')) {
        const selected = button.dataset.previewBuild === build.id;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
        button.closest('.build').classList.toggle('is-previewing', selected);
    }
}

function renderBuilds(items) {
    const list = node('div', '', 'build-list');
    for (const build of items) {
        const entry = node('article', '', 'build');
        const detail = node('div');
        detail.append(node('h2', build.title), node('p', build.desc));
        const date = node('div', '', 'build-date');
        date.append(dateNode(build.addedAt));
        const actions = node('div', '', 'actions');
        const editable = playableSettingsBuilds.get(build.id);
        const selected = build === activeBuild;
        const switcher = action('Preview here', () => showBuild(build));
        switcher.dataset.previewBuild = build.id;
        switcher.setAttribute('aria-pressed', String(selected));
        switcher.classList.toggle('is-active', selected);
        entry.classList.toggle('is-previewing', selected);
        actions.append(switcher, link(editable ? 'Edit settings' : 'Open preview', editable ? settingsUrl(build) : preview(build), 'button primary'));
        if (editable) actions.append(link('Screenshot view', route('editor/screenshot.html', { game: build.id }), 'button'));
        actions.append(
            action('Phone QR', () => phoneDialog(build)),
            action('Copy link', () => copy(preview(build))),
            link('Open HTML', new URL('playables/' + encodeURIComponent(build.id) + '/playable.html', location.href), 'button')
        );
        entry.append(detail, date, actions);
        list.append(entry);
    }
    return list;
}

function buildMatches(build, query) {
    return [build.id, build.title, build.desc, build.category].some(text => text.toLowerCase().includes(query));
}

function render() {
    const query = get('search').value.trim().toLowerCase();
    const byName = get('sort').value === 'name';
    const category = get('category').value;
    const categoryMatches = build => !category || build.category === category;
    const items = game
        ? game.builds.filter(build => categoryMatches(build) && buildMatches(build, query)).sort((a, b) => byName ? a.title.localeCompare(b.title) : timestamp(b.addedAt) - timestamp(a.addedAt))
        : groups.map(item => ({
            ...item,
            builds: item.builds.filter(build => categoryMatches(build)
                && (item.name.toLowerCase().includes(query) || buildMatches(build, query)))
        })).filter(item => item.builds.length).sort((a, b) => byName ? a.name.localeCompare(b.name) : timestamp(latest(b)) - timestamp(latest(a)));
    get('results').replaceChildren(items.length
        ? (game ? renderBuilds(items) : renderGames(items))
        : node('p', 'No matches. Try a different search.', 'no-results'));
    const count = game ? items.length : items.reduce((total, item) => total + item.builds.length, 0);
    get('page-count').textContent = (game ? '' : items.length + (items.length === 1 ? ' game · ' : ' games · ')) + count + ' ' + (count === 1 ? 'build' : 'builds');
}

if (game) {
    document.title = game.name + ' | Fumb Playables';
    get('page-title').textContent = game.name;
    get('back-link').hidden = false;
    get('search').placeholder = 'Search builds';
    if (game.cover) {
        document.querySelector('.page-heading').append(gameArt(game, 'game-heading-art'));
        document.querySelector('.page-heading').classList.add('has-game-art');
    }
    get('library-toolbar').hidden = game.builds.length === 1;
    get('catalog-content').classList.add('game-layout');
    get('game-preview').hidden = false;
    const firstBuild = [...game.builds].sort((a, b) => timestamp(b.addedAt) - timestamp(a.addedAt))[0];
    showBuild(firstBuild);
}
get('search').addEventListener('input', render);
get('sort').addEventListener('change', render);
const filter = get('category');
for (const category of [...new Set((game?.builds ?? playables).map(build => build.category))].sort()) {
    const option = node('option', category);
    option.value = category;
    filter.append(option);
}
filter.addEventListener('change', render);
if (!game) renderFeatured(groups.find(item => item.id === 'pug-burst'));
render();
