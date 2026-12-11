'use strict';
const $ = id => document.getElementById(id);
const previewLoader = PlayableLoading.attach($('preview'), () => {
  $('previewLabel').textContent = 'Preview opened';
  $('previewState').textContent = 'Tap the game if your browser requires a gesture for audio.';
});
let original = '', sourceName = '', previewUrl = '', importRevision = 0;
let controls = [];
let previewBlob = null, screenshotWindow = null;
let previewToken = '', ctaCount = 0;
$('dismissCta').addEventListener('click', () => { $('ctaBanner').hidden = true; });
window.addEventListener('message', event => {
  const data = event.data;
  if (screenshotWindow && event.source === screenshotWindow && event.origin === window.location.origin
      && data?.type === 'fumb-screenshot-ready' && previewBlob) {
    event.source.postMessage({ type: 'fumb-screenshot-preview', html: previewBlob }, event.origin);
    return;
  }
  if (event.source !== $('preview').contentWindow || !previewToken || data?.token !== previewToken) return;
  if (data.type === 'playable-preview-ready') {
    previewLoader.ready();
    return;
  }
  if (data.type !== 'playable-preview-cta') return;
  ctaCount++;
  const method = typeof data.method === 'string' ? data.method.slice(0,100) : 'Store redirect';
  $('ctaDetail').textContent = 'Redirect #' + ctaCount + ' · ' + method;
  $('ctaUrl').textContent = typeof data.url === 'string' ? data.url.slice(0,2000) : '';
  $('ctaBanner').hidden = false;
  status('CTA CLICKED — redirect #' + ctaCount + ' detected (' + method + ').');
});
const allGroups = Symbol('all settings');
let fieldRows = [], activeGroup = allGroups, tabButtons = [];
function navigationGroup(field) {
  if (field.websiteTab) return field.websiteTab;
  if (field.group === 'Redirect' || /redirect|storeUrl|MraidManager/i.test(field.key)) return 'Redirect & Links';
  if (field.type === 'image') return 'Images';
  if (field.type === 'color' || /useCustomArrowColor/.test(field.key)) return 'Colors';
  if (['Gameplay','Movement','Rewards'].includes(field.group)) return 'Gameplay';
  if (field.type === 'audio' || field.group === 'Audio') return 'Audio';
  return 'Advanced';
}
const settingPriority = ['ArrowGame.activeLevelCount','ArrowGame.escapeSpeed','ArrowBoardView.arrowThickness','CoinCounter.rewardPerArrow','ArrowGame.useCustomArrowColor','ArrowGame.arrowColor','ArrowGame.correctMoveColor','Camera.clearColor','ArrowBoardView.dotColor','ArrowBoardView.completionWaveColor','ArrowGame.lastLevelRedirectEnabled','ArrowGame.lastLevelRedirectAfterMoves','ArrowGame.lastLevelRedirectEveryXMoves','MraidManager.androidStoreUrl','MraidManager.iosStoreUrl'];
function filterSettings() {
  const query = $('settingSearch').value.trim().toLowerCase();
  let visible = 0;
  for (const item of fieldRows) {
    const matches = (activeGroup === allGroups || item.field.navigationGroup === activeGroup) && (!query || (item.field.label + ' ' + item.field.key + ' ' + item.field.group + ' ' + item.field.navigationGroup).toLowerCase().includes(query));
    item.row.hidden = !matches;
    if (matches) visible++;
  }
  for (const item of tabButtons) {
    item.button.setAttribute('aria-selected', String(item.group === activeGroup));
    item.button.tabIndex = item.group === activeGroup ? 0 : -1;
  }
  $('settingCount').textContent = visible + (visible === 1 ? ' setting' : ' settings') + ' · Export includes every tab';
}
$('settingSearch').addEventListener('input', filterSettings);
function status(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function edited() {
  if (!original) return;
  $('previewLabel').textContent = 'Settings changed';
  $('previewState').textContent = 'Apply settings to refresh the preview. Export always uses the current fields.';
  status('Settings updated. Apply to preview, or export directly.');
}
function renderFields(fields) {
  fields = fields.map(field => ({...field, navigationGroup: navigationGroup(field)})).sort((a,b) => {
    const aIndex=settingPriority.indexOf(a.key), bIndex=settingPriority.indexOf(b.key);
    return (aIndex < 0 ? 999 : aIndex) - (bIndex < 0 ? 999 : bIndex) || a.label.localeCompare(b.label);
  });
  const container = $('dynamicFields');
  container.replaceChildren();
  controls = []; fieldRows = []; tabButtons = []; activeGroup = allGroups;
  $('settingSearch').value = ''; $('settingSearch').disabled = false;
  const tabs = $('settingTabs'); tabs.replaceChildren();
  const preferred = ['Gameplay','Colors','Redirect & Links','Images','Audio','Advanced'];
  const groups = [...new Set(fields.map(field => field.navigationGroup))];
  groups.sort((a,b) => { const x=preferred.indexOf(a),y=preferred.indexOf(b);return (x<0?99:x)-(y<0?99:y)||a.localeCompare(b); });
  activeGroup = groups[0] ?? allGroups;
  let allLabel = 'All';
  while (groups.includes(allLabel)) allLabel += ' settings';
  for (const [index, group] of [...groups, ...(groups.length > 1 ? [allGroups] : [])].entries()) {
    const title = group === allGroups ? allLabel : group;
    const button = element('button', 'setting-tab', title);
    button.type = 'button'; button.id = 'settings-tab-' + index; button.setAttribute('role','tab');
    button.setAttribute('aria-controls','dynamicFields');
    button.addEventListener('click', () => { activeGroup = group; filterSettings(); $('dynamicFields').setAttribute('aria-labelledby',button.id); $('fieldScroller').scrollTop = 0; });
    button.addEventListener('keydown', event => {
      let next;
      const current = tabButtons.findIndex(item => item.button === button);
      if(event.key === 'ArrowRight') next=(current+1)%tabButtons.length;
      if(event.key === 'ArrowLeft') next=(current+tabButtons.length-1)%tabButtons.length;
      if(event.key === 'Home') next=0;
      if(event.key === 'End') next=tabButtons.length-1;
      if(next!==undefined){event.preventDefault();tabButtons[next].button.click();tabButtons[next].button.focus();}
    });
    tabButtons.push({group,button});tabs.append(button);
  }
  container.setAttribute('role','tabpanel'); container.setAttribute('aria-labelledby','settings-tab-0');
  if (!fields.length) container.append(element('p', 'helper', 'This build exposes no settings.'));
  for (const [index, field] of fields.entries()) {
    const row = element('div', 'dynamic-field');
    fieldRows.push({field,row});
    const label = element('label', 'field-label', field.label);
    const id = 'setting-' + index;
    label.htmlFor = id;
    row.append(label);
    if (!field.editable) {
      const value = element('pre', 'readonly-value', JSON.stringify(field.value, null, 2));
      row.append(value, element('p', 'helper', 'Read-only structure or unsupported field type. Preserved in your export.'));
      container.append(row);
      continue;
    }
    let type = field.type;
    const isAudio = field.type === 'audio';
    const isMedia = field.type === 'image' || isAudio;
    let mediaValue = isMedia ? field.value : null;
    let mediaPending = false;
    const input = element('input', 'setting-input');
    input.id = id;
    function setType(nextType) {
      type = nextType;
      input.type = isMedia ? 'file' : type === 'boolean' ? 'checkbox' : type === 'number' ? 'number' : 'text';
      if (isMedia) input.accept = isAudio ? '.mp3,audio/mpeg' : 'image/png,image/jpeg,image/webp';
      input.className = type === 'boolean' ? 'boolean-input' : 'setting-input';
      input.removeAttribute('min'); input.removeAttribute('max'); input.removeAttribute('step');
      if (type === 'number') {
        input.step = field.step === undefined ? 'any' : String(field.step);
        if (field.min !== undefined) input.min = field.min;
        if (field.max !== undefined) input.max = field.max;
      }
      if (type === 'boolean') input.checked = typeof field.value === 'boolean' ? field.value : false;
      else if (!isMedia) input.value = field.value === null ? '' : String(field.value);
    }
    setType(type);
    if (field.chooseType) {
      const typeLabel = element('label', 'type-label', 'Value type ');
      const select = element('select', 'type-select');
      select.setAttribute('aria-label', field.label + ' value type');
      for (const [value, title] of [['number', 'Number'], ['string', 'Text'], ['boolean', 'Checkbox']]) {
        const option = element('option', '', title); option.value = value; select.append(option);
      }
      select.addEventListener('change', () => { setType(select.value); edited(); });
      typeLabel.append(select); row.append(typeLabel);
    }
    row.append(input);
    if (type === 'color') {
      const picker = element('input', 'color-picker'); picker.type = 'color';
      picker.setAttribute('aria-label', field.label + ' color picker');
      picker.value = /^#[a-f\d]{6}/i.test(input.value) ? input.value.slice(0,7) : '#ffffff';
      picker.addEventListener('input', () => { input.value = picker.value + (input.value.length === 9 ? input.value.slice(7) : ''); if (useDefault) { useDefault.checked = false; input.disabled = false; } edited(); });
      input.addEventListener('input', () => { if (/^#[a-f\d]{6}/i.test(input.value)) picker.value = input.value.slice(0,7); });
      row.append(picker, element('p', 'helper', 'Hex color: #RRGGBB, or #RRGGBBAA to include transparency.'));
    }
    let mediaPreview = null;
    if (isMedia) {
      mediaPreview = isAudio ? element('audio', 'audio-preview') : element('img', 'image-preview');
      if (isAudio) {
        mediaPreview.controls = true;
        mediaPreview.preload = 'none';
        mediaPreview.setAttribute('aria-label', field.label + ' preview');
      } else {
        mediaPreview.alt = field.label + ' replacement';
      }
      mediaPreview.hidden = !mediaValue;
      if (mediaValue) mediaPreview.src = mediaValue;
      const mediaInfo = element('p', 'helper', mediaValue ? 'Embedded replacement.' : 'The bundled asset is used until you upload a replacement.');
      row.append(mediaPreview, mediaInfo);
      const revision = importRevision;
      let upload = 0;
      input.addEventListener('change', async () => {
        const file = input.files[0]; if (!file) return;
        if (isAudio ? !/\.mp3$/i.test(file.name) : !['image/png','image/jpeg','image/webp'].includes(file.type)) {
          status(isAudio ? 'Choose an MP3 file.' : 'Choose a PNG, JPG, or WebP image.', true);
          input.value = '';
          return;
        }
        const request = ++upload;
        mediaPending = true;
        try {
          const source = isAudio ? new Blob([file], {type:'audio/mpeg'}) : file;
          const data = await new Promise((resolve,reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('File could not be read.'));
            reader.readAsDataURL(source);
          });
          if (revision !== importRevision || request !== upload) return;
          PlayableConfigEditor.validate(field, data, type);
          mediaValue = data;
          mediaPreview.src = data;
          mediaPreview.hidden = false;
          mediaInfo.textContent = file.name + ' · ' + (file.size / 1024).toFixed(1) + ' KB · embedded in export';
          if (useDefault) useDefault.checked = false;
          edited();
        } catch (error) {
          if (revision === importRevision && request === upload) status(error.message,true);
        } finally {
          if (request === upload) mediaPending = false;
        }
      });
    }
    if (field.description) row.append(element('p', 'helper', field.description));
    let useDefault = null;
    if (field.nullable) {
      const defaultLabel = element('label', 'checkbox');
      useDefault = element('input'); useDefault.type = 'checkbox'; useDefault.checked = field.value === null;
      input.disabled = useDefault.checked && !isMedia;
      defaultLabel.append(useDefault, document.createTextNode(isAudio ? 'Use sound from imported build' : isMedia ? 'Use original image (no override)' : 'Use Cocos default (null)'));
      useDefault.addEventListener('change', () => { input.disabled = useDefault.checked && !isMedia; if (mediaPreview) { mediaPreview.hidden = useDefault.checked || !mediaValue; if (isAudio && useDefault.checked) mediaPreview.pause(); } edited(); });
      row.append(defaultLabel);
    }
    input.addEventListener('input', edited);
    controls.push({ field, input, useDefault, getType: () => type, getMedia: () => mediaValue, isMediaPending: () => mediaPending });
    container.append(row);
  }
  filterSettings();
}
function currentHtml() {
  if (!original) throw new Error('Import a playable HTML first.');
  const changes = Object.create(null), types = Object.create(null);
  for (const control of controls) {
    const { field, input, useDefault, getType } = control;
    const type = getType();
    let value;
    if (control.isMediaPending()) throw new Error(field.label + ': wait for the upload to finish.');
    if (useDefault?.checked) value = null;
    else if (type === 'image' || type === 'audio') {
      value = control.getMedia();
      if (!value) throw new Error(field.label + ': upload a replacement or use the bundled asset.');
    }
    else if (type === 'boolean') value = input.checked;
    else if (type === 'number') {
      value = input.valueAsNumber;
      if (!input.value.trim() || !Number.isFinite(value)) throw new Error(field.label + ': enter a valid number.');
    } else value = input.value;
    changes[field.key] = value; types[field.key] = type;
  }
  return PlayableConfigEditor.update(original, changes, types);
}
function clearPreview() {
  previewToken = ''; ctaCount = 0; $('ctaBanner').hidden = true;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = '';
  $('device').hidden = true;
  $('empty').hidden = false;
}
function showPreviewLoading(url) {
  $('empty').hidden = true;
  $('device').hidden = false;
  $('previewLabel').textContent = 'Loading playable…';
  $('previewState').textContent = 'Starting the game.';
  if (url) previewLoader.navigate(url, true);
  else previewLoader.start();
}

async function importFile(file) {
  if (!file) return;
  const revision = ++importRevision;
  try {
    if (!/\.html?$/i.test(file.name)) throw new Error('Choose a self-contained .html or .htm file. ZIP files are not supported in this starter.');
    if (!original) showPreviewLoading();
    const html = await file.text();
    if (revision !== importRevision) return;
    const parsed = PlayableConfigEditor.read(html);
    original = html; sourceName = file.name;
    renderFields(parsed.fields);
    $('fields').disabled = false;
    $('export').disabled = false;
    $('filename').textContent = file.name;
    const count = parsed.fields.filter(field => field.editable).length;
    $('filesize').textContent = (file.size / 1024).toFixed(1) + ' KB · ' + count + ' editable setting' + (count === 1 ? '' : 's');
    $('fileInfo').hidden = false;
    startPreview(original);
    status('Build imported. Preview started with ' + count + ' editable setting' + (count === 1 ? '' : 's') + '.');
  } catch (error) {
    if (revision === importRevision) {
      if (!previewUrl && !$('device').hidden) {
        previewLoader.fail();
        $('previewLabel').textContent = 'Preview unavailable';
        $('previewState').textContent = error.message;
      }
      status(error.message, true);
    }
  }
}
$('file').addEventListener('change', event => { importFile(event.target.files[0]); event.target.value = ''; });
for (const eventName of ['dragenter', 'dragover']) $('dropzone').addEventListener(eventName, event => { event.preventDefault(); $('dropzone').classList.add('dragging'); });
for (const eventName of ['dragleave', 'drop']) $('dropzone').addEventListener(eventName, event => { event.preventDefault(); $('dropzone').classList.remove('dragging'); });
$('dropzone').addEventListener('drop', event => importFile(event.dataTransfer.files[0]));
function startPreview(importedHtml) {
  const html = typeof importedHtml === 'string' ? importedHtml : currentHtml();
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  const blob = new Blob([PlayablePreview.instrument(html, token)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  clearPreview();
  previewToken = token;
  previewBlob = blob;
  previewUrl = url;
  showPreviewLoading(previewUrl);
  screenshotWindow?.postMessage({ type: 'fumb-screenshot-preview', html: previewBlob }, window.location.origin);
}
$('settings').addEventListener('submit', event => {
  event.preventDefault();
  try { startPreview(); status('Preview restarted with your current settings.'); }
  catch (error) { status(error.message, true); }
});
$('resetSettings').addEventListener('click', () => {
  if (!original) return;
  try {
    // Reset from the untouched imported build, including booleans, colors,
    // image replacements, and fields currently hidden by tabs or search.
    importRevision++;
    renderFields(PlayableConfigEditor.read(original).fields);
    startPreview(original);
    status('All settings restored to the imported build defaults. Preview restarted.');
  } catch (error) { status(error.message, true); }
});
function downloadHtml(html, name) {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

$('export').addEventListener('click', async () => {
  const button = $('export');
  if (button.disabled) return;
  button.disabled = true;
  try {
    const name = sourceName.replace(/\.html?$/i, '') + '-configured.html';
    status('Preparing export…');
    const result = await PackedPlayableAudio.bake(currentHtml());
    downloadHtml(result.html, name);
    const details = [];
    if (result.replaced) details.push(result.replaced + (result.replaced === 1 ? ' bundled sound replaced' : ' bundled sounds replaced'));
    if (result.embedded) details.push(result.embedded + (result.embedded === 1 ? ' sound embedded alongside the original' : ' sounds embedded alongside their originals'));
    status('Export ready: ' + name + (details.length ? ' · ' + details.join(' · ') : '.'));
  } catch (error) { status(error.message, true); }
  finally { button.disabled = !original; }
});

for (const orientation of ['portrait', 'landscape']) $(orientation).addEventListener('click', () => {
  $('device').classList.toggle('landscape', orientation === 'landscape');
  $('portrait').setAttribute('aria-pressed', String(orientation === 'portrait'));
  $('landscape').setAttribute('aria-pressed', String(orientation === 'landscape'));
});
window.addEventListener('pagehide', () => { if (previewUrl) URL.revokeObjectURL(previewUrl); });

async function loadCatalogBuild() {
  const params = new URLSearchParams(window.location.search);
  const game = params.get('game');
  if (game === null) return;
  const file = params.get('file') || 'playable.html';
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(game) || !/^[a-z0-9][a-z0-9_-]*\.html$/i.test(file)) {
    status('Invalid playable link.', true);
    return;
  }

  $('importPanel').hidden = true;
  const build = typeof playables === 'undefined' ? undefined : playables.find(item => item.id === game);
  const entry = build && games.find(item => item.id === build.game);
  const title = entry?.name ?? (game === 'cashfactory' ? 'Cash Factory' : game.replace(/[-_]+/g, ' '));
  document.title = title + ' | Fumb Playables';
  document.querySelector('h1').textContent = title;
  $('editor-kicker').hidden = false;
  if (entry) {
    const back = $('editor-back');
    const link = new URL('../', window.location.href);
    link.searchParams.set('game', entry.id);
    back.href = link.href;
    back.textContent = 'Back to ' + entry.name;
    if (entry.cover) {
      $('editor-cover').src = new URL('../covers/' + entry.cover, window.location.href).href;
      $('editor-cover').hidden = false;
      $('editor-intro').classList.add('has-cover');
    }
  }
  const phone = new URL('../playables/index.html', window.location.href);
  phone.search = new URLSearchParams({ game, view: 'play' });
  $('phoneLink').href = phone.href;
  $('phoneQrImage').src = 'https://api.qrserver.com/v1/create-qr-code/?size=192x192&data=' + encodeURIComponent(phone.href);
  const screenshot = new URL('screenshot.html', window.location.href);
  screenshot.searchParams.set('game', game);
  $('screenshotLink').href = screenshot.href;
  $('screenshotLink').addEventListener('click', event => {
    event.preventDefault();
    screenshotWindow = window.open(screenshot.href, '_blank');
    if (!screenshotWindow) status('Allow pop-ups to open the screenshot view.', true);
  });
  $('phoneQr').hidden = false;

  const revision = importRevision;
  showPreviewLoading();
  status('Loading playable settings…');
  try {
    const buildUrl = new URL('../playables/' + game + '/' + file, window.location.href);
    const response = await fetch(buildUrl);
    if (!response.ok) throw new Error('Could not load the playable (HTTP ' + response.status + ').');
    const blob = await response.blob();
    if (revision !== importRevision) return;
    await importFile(new File([blob], game + '.html', { type: 'text/html' }));
  } catch (error) {
    if (revision === importRevision) {
      previewLoader.fail();
      $('previewLabel').textContent = 'Preview unavailable';
      $('previewState').textContent = error.message;
      status(error.message, true);
    }
  }
}
loadCatalogBuild();
