/**
 * hermes-minimalist — a quieter, flatter layout for Hermes Desktop (redesigned shell).
 *
 * - Collapsed main nav = thin 44px icon strip; expanded nav starts below the band.
 * - Flat window: no rounded frames; one 60px top band (traffic lights centred) with a single
 *   hairline across the strip, chat list, conversation and every full page.
 * - The app's own chats toggle, tabs and agent chip, restyled as flat icons and compact pills.
 * - Flat, compact chat list; compact composer; accent-coloured working line with an amber glare.
 * - Type: system UI font / system monospace, regular weight, 15px messages. One highlight colour.
 *
 * - Advanced mode's open status bar sits centred right under the composer, which rises one row.
 *
 * CSS only (plus a little JS that keeps the band 60 screen px at any zoom, matches its fill to
 * the window background, and lines the status bar up with the chat pane). No network calls, no
 * files, no background processes.
 * ⌘K → "Minimalist layout: on/off" switches it off.
 *
 * NOTE: the CSS targets the app's markup ([data-slot], .portal-*), which is not a stable plugin
 * API. Built against Hermes 1.0.7; an app update can break parts of the look until fixed here.
 */
import { PALETTE_AREA, host } from '@hermes/plugin-sdk'

const ID = 'hermes-minimalist'
const STYLE_ID = 'hermes-minimalist-style'

const RAIL = '44px' // collapsed strip width
// The app seats the macOS traffic lights at y = 23–37px (centre 30); plugins cannot move them.
// 60px = lights' centre (30) × 2, so lights and every band control sit exactly mid-band.
// The traffic lights live in SCREEN pixels; at a UI zoom (⌘+ / ⌘-) CSS pixels scale but the lights
// don't. --ol-z (= window zoom, set from JS) converts the band back to screen pixels.
const BAND = 'calc(60px / var(--ol-z, 1))' // top band height, same across the whole window
const BTN = '26px' // band button size
const BTN_TOP = 'calc(30px / var(--ol-z, 1) - 13px)' // band buttons share the lights' centre line
const TAB_H = '30px' // conversation tab height (sits on the band line)
const LIGHTS_END = 'calc(80px / var(--ol-z, 1))' // first band icon starts here (lights end at ~72 screen px)
const LINE = 'var(--ui-stroke-tertiary, rgba(201, 209, 217, 0.1))'

const P = ":root[data-shell='portal']"
const NAV = `${P} [data-slot='global-nav']`
const NAVC = `${P} [data-slot='global-nav'][data-collapsed='true']`

const CSS = `
@media (min-width: 640px) {
  /* ================= Flat window: drop the rounded frame around the workspace ================= */
  ${P} [data-slot='layout-tree'] {
    border: 0 !important;
    border-radius: 0 !important;
  }
  ${P} [data-slot='layout-cover'] {
    margin: 0 !important;
  }
  /* ================= Status bar (Advanced mode, open) ================= */
  /* In a chat the window stays edge to edge: the composer rises one row and the readouts sit
     centred right under it, across the chat pane (the script sets --ol-sb-l / --ol-sb-r from the
     pane and marks the root data-ol-sb). */
  ${P}[data-portal-status-bar][data-ol-sb] [data-chat-surface] [data-slot='composer-dock'] {
    padding-bottom: calc(var(--portal-status-bar-floor, 0.75rem) + var(--portal-status-bar-height, 1.25rem) + 8px) !important;
  }
  ${P}[data-ol-sb] [data-slot='portal-status-bar'][data-open] {
    left: var(--ol-sb-l) !important;
    right: var(--ol-sb-r) !important;
    inset-inline-end: var(--ol-sb-r) !important;
    max-width: none !important;
    justify-content: safe center !important;
  }
  ${P}[data-ol-sb] [data-slot='portal-status-bar'][data-open] [data-slot='portal-status-bar-items'] {
    justify-content: safe center !important;
  }
  /* Pages without a chat composer (settings, cron, …): keep the app's own lift of the frame off
     the window floor so the readouts don't cover the page, with one hairline closing it. */
  ${P}[data-portal-status-bar]:not([data-ol-sb]) [data-slot='layout-cover'] {
    margin-block-end: var(--portal-workspace-inset-bottom, 0px) !important;
  }
  ${P}[data-portal-status-bar]:not([data-ol-sb]) [data-slot='layout-tree'] {
    border-block-end: 1px solid ${LINE} !important;
  }
  ${P} [data-slot='layout-cover']::before,
  ${P} [data-slot='layout-cover']::after {
    display: none !important;
  }
  /* Separator between the chat list and the conversation */
  ${P} [data-tree-group][data-zone-pane='workspace'] {
    box-shadow: inset 1px 0 0 ${LINE} !important;
  }

  /* ================= Top band ================= */
  /* Band bottom line across the strip … */
  ${NAV}::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    top: calc(${BAND} - 1px);
    height: 1px;
    background: ${LINE};
    pointer-events: none;
  }
  /* … and across the chat list, plus the strip/list divider below the band */
  ${P} .portal-sidebar::before {
    content: '';
    position: absolute;
    left: 0;
    top: ${BAND};
    bottom: 0;
    width: 1px;
    background: ${LINE};
    pointer-events: none;
    z-index: 2;
  }

  /* Chat list head becomes the band: no "Chats" wordmark, small icons after the lights */
  ${P} .portal-sidebar-head {
    height: ${BAND} !important;
    min-height: ${BAND} !important;
    box-sizing: border-box !important;
    padding: ${BTN_TOP} 8px 0 8px !important;
    align-items: flex-start !important;
    justify-content: flex-start !important;
    flex-wrap: nowrap !important;
    border-bottom: 1px solid ${LINE};
    margin-bottom: 8px !important;
  }
  ${P}[data-global-nav-collapsed='true'] .portal-sidebar-head {
    padding-inline-start: calc(${LIGHTS_END} - ${RAIL}) !important;
  }
  ${P} .portal-sidebar-head .portal-sidebar-brand {
    display: none !important;
  }
  ${P} .portal-sidebar-head [data-slot='portal-sidebar-head-actions'] {
    margin-inline-start: 0 !important;
    justify-content: flex-start !important;
    gap: 2px !important;
    flex-wrap: nowrap !important;
  }
  /* Search first (left-most), then Mark all read */
  /* (both buttons share the search-toggle class, so match the search one by its aria-controls/label) */
  ${P} .portal-sidebar-head [data-slot='portal-sidebar-head-actions'] > * {
    order: 1 !important;
  }
  ${P} .portal-sidebar-head [data-slot='portal-sidebar-head-actions'] > :is([aria-label^='Search'], :has([aria-label^='Search'])) {
    order: 0 !important;
  }
  ${P} .portal-sidebar .portal-sidebar-head :is(.portal-sidebar-search-toggle, .ol-btn, button) {
    width: ${BTN} !important;
    height: ${BTN} !important;
    min-width: ${BTN} !important;
    border-radius: 6px !important;
    background: transparent !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} .portal-sidebar .portal-sidebar-head :is(.portal-sidebar-search-toggle, .ol-btn, button):hover,
  ${P} .portal-sidebar .portal-sidebar-head :is(.portal-sidebar-search-toggle, button)[aria-expanded='true'] {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
    color: var(--ui-text-primary) !important;
  }
  ${P} .portal-sidebar .portal-sidebar-head :is(svg, .codicon) {
    width: 16px !important;
    height: 16px !important;
    font-size: 16px !important;
  }
  ${P} .ol-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    padding: 0;
    cursor: pointer;
    -webkit-app-region: no-drag;
  }

  /* ================= Conversation header: same band, compact tabs ================= */
  ${P} [data-zone-pane] [data-panel-header] {
    height: ${BAND} !important;
    min-height: ${BAND} !important;
    box-sizing: border-box !important;
    box-shadow: none !important;
    align-items: center !important;
    /* filled with the pane's own background so the pane's left divider (inset shadow) stops at
       the band line, like on the full pages */
    background: var(--ol-band-fill, var(--ui-chat-surface-background)) !important;
    position: relative;
    z-index: 1;
  }
  /* One hairline only: the app already draws its own via ::after; a second one stacked on it
     doubled the opacity and made the tab line brighter than the rest of the band. */
  ${P} [data-zone-pane] [data-panel-header]::after {
    background: ${LINE} !important;
    height: 1px !important;
  }
  /* Tabs are centred on the same line as the traffic lights (y = 30) */
  ${P} [data-zone-pane] [data-panel-header] [data-zone-tabstrip] {
    height: ${BAND} !important;
    align-items: center !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [role='tablist'] {
    height: auto !important;
    align-items: center !important;
    gap: 2px !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab'] {
    height: ${TAB_H} !important;
    flex: 0 1 auto !important;
    width: auto !important;
    min-width: 0 !important;
    max-width: 160px !important;
    padding-inline: 8px !important;
    border-radius: 6px !important;
    border-left-color: transparent !important;
    box-shadow: none !important;
    margin: 0 !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab']:not([data-active='true']) {
    background: transparent !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab']:not([data-active='true']):hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab'][data-active='true'] {
    background: var(--portal-sidebar-row-selected, rgba(255, 255, 255, 0.1)) !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab'] .pane-tab-content {
    height: ${TAB_H} !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab-label'] {
    padding-inline: 4px !important;
  }
  /* Status icon (spinner / unread dot): flush with the tab's left padding, 6px gap before the title */
  ${P} [data-zone-pane] [data-panel-header] .pane-tab-content > span:first-child:not([data-slot]) {
    margin: 0 !important;
  }
  ${P} [data-zone-pane] [data-panel-header] .pane-tab-content .tab-key-hint-icon > span {
    margin: 0 !important;
  }
  ${P} [data-zone-pane] [data-panel-header] .pane-tab-content > span:first-child:not([data-slot]) + [data-slot='pane-tab-label'] {
    padding-inline-start: 6px !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab-label'] > span {
    font-size: 13px !important;
    font-weight: 400 !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    line-height: 16px !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab-close'],
  ${P} [data-zone-pane] [data-panel-header] [data-slot='pane-tab-close'] button {
    height: ${TAB_H} !important;
  }
  /* Right-hand header buttons: same size and centre line as the band icons */
  ${P} [data-zone-pane] [data-panel-header] .portal-chat-bar-tools {
    height: ${BAND} !important;
    align-items: flex-start !important;
    padding-top: ${BTN_TOP} !important;
    gap: 2px !important;
  }
  ${P} [data-zone-pane] [data-panel-header] .portal-chat-bar-tools button {
    width: ${BTN} !important;
    height: ${BTN} !important;
    min-width: ${BTN} !important;
    border-radius: 6px !important;
    background: transparent !important;
  }
  ${P} [data-zone-pane] [data-panel-header] .portal-chat-bar-tools button:hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
  }
  ${P} [data-zone-pane] [data-panel-header] .portal-chat-bar-tools :is(svg, .codicon) {
    width: 16px !important;
    height: 16px !important;
    font-size: 16px !important;
  }

  /* ================= Flat chat list (no cards, file-tree feel) ================= */
  ${P} {
    --portal-sidebar-chat-row: 1.875rem;
    --portal-sidebar-chat-fill-gap: 0px;
  }
  /* Machine groups (ithaca, This device): no tinted rounded panel */
  ${P} .portal-sidebar [data-slot='gateway-group'],
  ${P} .portal-sidebar [data-slot='gateway-group'] > [data-slot='gateway-heading'],
  ${P} .portal-sidebar [data-slot='gateway-group'][data-open='true'] > [data-slot='gateway-heading'] {
    background: transparent !important;
    border-radius: 6px !important;
    box-shadow: none !important;
  }
  ${P} .portal-sidebar [data-slot='gateway-heading']:hover {
    background: var(--portal-sidebar-hover) !important;
  }
  ${P} .portal-sidebar [data-slot='agent-section'] .portal-section-scroll {
    border-radius: 0 !important;
  }
  /* Agent rows (Caddy): plain row, no card, texture, shadow or outline */
  ${P} .portal-sidebar [data-slot='agent-heading'] {
    background: transparent !important;
    box-shadow: none !important;
    outline-color: transparent !important;
    border-radius: 6px !important;
  }
  ${P} .portal-sidebar [data-slot='agent-heading']::before,
  ${P} .portal-sidebar [data-slot='agent-heading']::after {
    display: none !important;
  }
  ${P} .portal-sidebar [data-slot='agent-heading']:hover {
    background: var(--portal-sidebar-hover) !important;
  }
  /* Tighter horizontal padding (was 20px panel + 5px group + 6px machine + 12px row) */
  ${P} { --ol-list-pad: 10px; }
  ${P} .portal-sidebar [data-slot='sidebar-content'] {
    padding-inline: var(--ol-list-pad) !important;
  }
  /* the head bleeds back to the panel edges so its icons keep clear of the traffic lights */
  ${P} .portal-sidebar [data-slot='sidebar-content'] > .portal-sidebar-head {
    margin-inline: calc(var(--ol-list-pad) * -1) !important;
  }
  ${P} .portal-sidebar .portal-section-scroll,
  ${P} .portal-sidebar [data-slot='gateway-group'],
  ${P} .portal-sidebar [data-slot='gateway-heading'] {
    padding-inline: 0 !important;
    margin-inline: 0 !important;
  }
  ${P} .portal-sidebar .portal-machine-agents {
    padding-inline: 0 !important;
  }
  ${P} .portal-sidebar [data-slot='sidebar-section-label'] {
    padding-inline: 8px 0 !important;
    padding-top: 6px !important;
  }
  /* list starts right under the band (was 8px gap + 10px label padding) */
  ${P} .portal-sidebar .portal-sidebar-head {
    margin-bottom: 0 !important;
  }
  ${P} .portal-sidebar [data-slot='gateway-heading'] > * {
    padding-inline-start: 8px;
  }
  ${P} .portal-sidebar [data-slot='agent-heading'] {
    padding-inline: 6px 4px !important;
  }
  ${P} .portal-sidebar .portal-agent-sessions .portal-session-row {
    padding-inline: 8px 6px !important;
  }

  /* Chat rows: compact; selected = soft fill only, no outlined box */
  ${P} .portal-sidebar .portal-session-row[aria-current='page']::after {
    box-shadow: none !important;
  }
  ${P} .portal-sidebar :is(.portal-session-row, [data-slot='agent-heading']) {
    border-radius: 6px !important;
  }

  /* ================= Single-tab header (agent chip instead of a tab strip) ================= */
  /* With one chat open the app swaps the tab strip for a floating agent chip + its own Hide chats
     and right-panel buttons. Make it the same 60px band: hairline, flat controls on the lights' line. */
  ${P} [data-zone-pane] > [data-slot='portal-simple-panel-toggle'] {
    height: ${BAND} !important;
    min-height: ${BAND} !important;
    box-sizing: border-box !important;
    padding: 0 8px !important;
    align-items: center !important;
    border-bottom: 1px solid ${LINE} !important;
    background: var(--ol-band-fill, var(--ui-chat-surface-background)) !important;
    position: relative;
    z-index: 1;
  }
  /* the app's own Hide/Show chats button: flat 26px band icon */
  ${P} [data-slot='portal-simple-chats-toggle'],
  ${P} [data-panel-header] [data-slot='portal-chats-toggle'] {
    width: ${BTN} !important;
    height: ${BTN} !important;
    min-width: ${BTN} !important;
    border: 0 !important;
    box-shadow: none !important;
    border-radius: 6px !important;
    background: transparent !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} [data-slot='portal-simple-chats-toggle']:hover,
  ${P} [data-panel-header] [data-slot='portal-chats-toggle']:hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
    color: var(--ui-text-primary) !important;
  }
  ${P} :is([data-slot='portal-simple-chats-toggle'], [data-slot='portal-chats-toggle']) :is(svg, .codicon) {
    width: 16px !important;
    height: 16px !important;
  }
  /* chats toggle first (right after the lights / chat list), then the chip or tabs */
  ${P} [data-zone-pane] > [data-slot='portal-simple-panel-toggle'] > [data-slot='portal-simple-chats-toggle'] {
    order: -1;
    margin-inline-end: 4px;
  }
  /* chats collapsed: the header starts after the traffic lights */
  ${P}:has([data-slot='portal-simple-chats-toggle'][aria-expanded='false']) [data-zone-pane] > [data-slot='portal-simple-panel-toggle'],
  ${P}:has([data-panel-header] [data-slot='portal-chats-toggle'][aria-expanded='false']) [data-zone-pane] [data-panel-header] {
    padding-inline-start: calc(${LIGHTS_END} - ${RAIL}) !important;
  }
  /* Several tabs: the app parks the chats toggle at the far right; pin it to the left edge of the
     header instead (same spot as with one chat), tabs start after it */
  ${P} [data-zone-pane] [data-panel-header]:has([data-slot='portal-chats-toggle']) .portal-chat-bar-tools {
    position: static !important;
  }
  ${P} [data-zone-pane] [data-panel-header] [data-slot='portal-chats-toggle'] {
    position: absolute !important;
    top: ${BTN_TOP} !important;
    left: var(--ol-tog-x, 8px) !important;
    z-index: 2;
  }
  ${P} [data-zone-pane] [data-panel-header]:has([data-slot='portal-chats-toggle']) > [data-slot='context-menu-trigger'] {
    padding-inline-start: 30px !important;
  }
  ${P}:has([data-panel-header] [data-slot='portal-chats-toggle'][aria-expanded='false']) [data-zone-pane] [data-panel-header] {
    --ol-tog-x: calc(${LIGHTS_END} - ${RAIL});
  }
  /* Floating agent chip over the conversation (several tabs): flat, quiet label */
  ${P} [data-zone-pane] [data-slot='chat-agent-chip'] {
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    border-radius: 6px !important;
    height: 26px !important;
    padding-inline: 4px 8px !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} [data-zone-pane] [data-slot='chat-agent-chip']:hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
    color: var(--ui-text-primary) !important;
  }
  ${P} [data-zone-pane] [data-slot='chat-agent-chip'] [data-slot='chat-agent-chip-name'] {
    font-size: 13px !important;
    font-weight: 400 !important;
  }
  ${P} [data-zone-pane] [data-slot='chat-agent-chip'] [data-slot='chat-agent-chip-avatar'] {
    width: 16px !important;
    height: 16px !important;
  }
  /* agent chip: flat, like an active tab pill */
  ${P} [data-slot='portal-simple-panel-toggle'] [data-slot='chat-agent-chip'] {
    height: ${TAB_H} !important;
    background: var(--portal-sidebar-row-selected, rgba(255, 255, 255, 0.1)) !important;
    border: 0 !important;
    box-shadow: none !important;
    border-radius: 6px !important;
    padding-inline: 6px 10px !important;
  }
  ${P} [data-slot='portal-simple-panel-toggle'] [data-slot='chat-agent-chip-name'] {
    font-size: 13px !important;
    font-weight: 400 !important;
  }
  ${P} [data-slot='portal-simple-panel-toggle'] [data-slot='chat-agent-chip-avatar'] {
    width: 16px !important;
    height: 16px !important;
  }
  /* right-panel button: same flat 26px icon button as the band */
  ${P} [data-slot='portal-simple-panel-toggle'] .portal-simple-panel-toggle {
    width: ${BTN} !important;
    height: ${BTN} !important;
    min-width: ${BTN} !important;
    border: 0 !important;
    box-shadow: none !important;
    border-radius: 6px !important;
    background: transparent !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} [data-slot='portal-simple-panel-toggle'] .portal-simple-panel-toggle:hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
    color: var(--ui-text-primary) !important;
  }

  /* Dictation: the waveform pill and its voice-options chevron read as one pill */
  ${P} [data-redesigned-composer] [data-slot='portal-composer-voice']:has([aria-label='Turn off dictation']) {
    background: color-mix(in srgb, var(--ui-text-primary) 8%, transparent) !important;
    border-radius: 8px !important;
    padding-inline-end: 4px !important;
    height: 30px !important;
  }
  ${P} [data-redesigned-composer] [data-slot='portal-composer-voice']:has([aria-label='Turn off dictation']) button {
    background: transparent !important;
  }
  ${P} [data-redesigned-composer] [data-slot='portal-composer-voice'] [aria-label='Voice options'] {
    margin-inline-start: 0 !important;
  }

  /* Wing (expand/collapse) reads as a real control */
  ${NAVC} .portal-nav-wing-badge {
    opacity: 1 !important;
    color: var(--ui-text-secondary, var(--portal-nav-ink)) !important;
  }

  /* No focus ring on the active agent row after a mouse click; keyboard focus still shows it */
  ${P} .portal-sidebar [data-slot='agent-heading']:not(:focus-visible),
  ${P} .portal-sidebar [data-slot='agent-heading'][data-outline-visible]:not(:focus-visible) {
    outline-color: transparent !important;
    box-shadow: none !important;
  }
  ${P} .portal-sidebar [data-slot='agent-heading']:not(:focus-visible) * {
    outline: none !important;
  }

  /* Chat list | conversation divider: the pane's resize sash already draws a full-height 1px line;
     the conversation pane's inset shadow drew a second one next to it (below the band only), which
     read as a brighter segment. Keep just the sash line. */
  ${P} [data-tree-group][data-zone-pane='workspace'] {
    box-shadow: none !important;
  }
  /* Chats collapsed: no sash any more, so draw the strip | conversation divider ourselves.
     A pseudo-element (not the inset shadow being switched on and off) so Chromium can't leave
     unpainted gaps in it until the next relayout. Starts under the band, like everywhere else. */
  ${P}:has(:is([data-slot='portal-chats-toggle'], [data-slot='portal-simple-chats-toggle'])[aria-expanded='false']) [data-tree-group][data-zone-pane='workspace']:not([data-zone-page])::before {
    content: '';
    position: absolute;
    top: ${BAND};
    bottom: 0;
    left: 0;
    width: 1px;
    background: ${LINE};
    z-index: 5;
    pointer-events: none;
  }

  /* ================= QA fixes ================= */
  /* Agent card rim (outline drawn from --portal-agent-card-rule) */
  ${P} .portal-sidebar [data-slot='agent-heading'] {
    --portal-agent-card-rule: transparent !important;
    --portal-agent-card-fill: transparent !important;
    outline-color: transparent !important;
  }
  ${P} .portal-sidebar [data-slot='agent-heading']:focus-visible {
    outline-color: var(--portal-focus-ring-color) !important;
  }
  /* The active-agent ring is an animated SVG outline, not CSS outline */
  ${P} .portal-sidebar [data-slot='agent-heading'] .portal-agent-outline {
    display: none !important;
  }
  /* Saturated brand tints -> tints of the highlight ink (Market chips, Settings banner, badges) */
  ${P} {
    --portal-raw-brand-8: color-mix(in srgb, var(--portal-text-brand) 8%, transparent) !important;
    --portal-raw-brand-10: color-mix(in srgb, var(--portal-text-brand) 10%, transparent) !important;
    --portal-raw-brand-12: color-mix(in srgb, var(--portal-text-brand) 12%, transparent) !important;
    --portal-raw-brand-25: color-mix(in srgb, var(--portal-text-brand) 25%, transparent) !important;
    --portal-raw-brand-60: color-mix(in srgb, var(--portal-text-brand) 60%, transparent) !important;
  }
  /* Text on the (now light) accent fill: dark ink in dark mode for contrast */
  ${P}.dark, ${P}[data-hermes-mode='dark'] {
    --portal-text-on-brand: #0d1117 !important;
    --msg-chip-brand-ink: #0d1117 !important;
  }
  /* Full pages: the Back button sat under the traffic lights; move it into the band after them */
  ${P} [data-slot='overlay-chrome-start'] {
    top: ${BTN_TOP} !important;
    inset-inline-start: calc(${LIGHTS_END} - ${RAIL}) !important;
  }
  ${P} [data-slot='overlay-chrome-start'] [data-slot='overlay-back'] {
    width: ${BTN} !important;
    height: ${BTN} !important;
    border-radius: 6px !important;
    background: transparent !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} [data-slot='overlay-chrome-start'] [data-slot='overlay-back']:hover {
    background: var(--portal-sidebar-hover, rgba(255, 255, 255, 0.06)) !important;
    color: var(--ui-text-primary) !important;
  }

  /* ================= Fonts: system defaults ================= */
  /* Use the OS interface font everywhere (SF Pro on macOS), plain bold headings, and the
     OS monospace (SF Mono / Menlo). A font picked in Settings → Appearance still wins. */
  ${P} {
    --ol-font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", emoji;
    --ol-font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    /* keep the trailing system stack: a chosen font that isn't installed must fall back to SF Pro,
       never to the browser's default serif */
    --portal-font-body: var(--dt-font-chosen, var(--ol-font-sans)), var(--ol-font-sans) !important;
    --portal-font-display: var(--dt-font-chosen, var(--ol-font-sans)), var(--ol-font-sans) !important;
    --portal-font-mono: var(--ol-font-mono) !important;
    --portal-font-signal: var(--ol-font-mono) !important;
    --dt-font-sans: var(--ol-font-sans) !important;
    --dt-font-mono: var(--ol-font-mono) !important;
  }

  /* ================= Full pages (Agents, Routines, Settings, Market, Library, Inbox…) ================= */
  /* Overlay pages: drop the rounded, outlined card; flat like the chat screen */
  ${P} [data-overlay-surface][data-page-surface] {
    padding: 0 !important;
  }
  ${P} [data-overlay-surface][data-page-surface] [data-glass-raised] {
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: inset 1px 0 0 ${LINE} !important;
    padding-top: ${BAND} !important;
  }
  /* Workspace pages: content starts below the band */
  ${P} [data-zone-page='true'] [data-slot='workspace-page-layer'] {
    top: ${BAND} !important;
  }
  /* The same 60px band + hairline as the chat screen (the app's own drag strip, resized) */
  ${P} [data-overlay-surface][data-page-surface]:not([data-in-tile]) > div > [data-glass-raised]::before,
  ${P}:not([data-portal-sheet]) [data-tree-group][data-zone-page][data-window-top]:not([data-zone-header])::before {
    content: '' !important;
    block-size: ${BAND} !important;
    box-sizing: border-box !important;
    border-bottom: 1px solid ${LINE} !important;
    inset: 0 0 auto !important;
    right: 0 !important;
    /* paint the band with the page's own fill so the vertical divider (an inset shadow on the
       page) stops at the band line instead of running up past the traffic lights */
    background: inherit !important;
  }

  /* ================= Type: quiet reading style ================= */
  /* Regular (400) everywhere; weight is reserved for real emphasis (bold in replies, headings).
     The selected chat is shown by its row fill, not by heavier text. Messages a touch larger with
     airy line height for a calm reading column. */
  ${P} :is(.portal-sidebar, [data-slot='global-nav'], [data-panel-header], [data-zone-pane], [data-slot='composer-root'])
    :where(*):not(strong, b, h1, h2, h3, h4, h5, h6, th, .font-semibold, .font-bold, .portal-section-count, .portal-sidebar-count, code, pre, pre *) {
    font-weight: 400 !important;
  }
  ${P} [data-zone-pane] :is(strong, b, .font-semibold, .font-bold) {
    font-weight: 600 !important;
  }
  ${P} [data-zone-pane] :is(h1, h2, h3, h4) {
    font-weight: 600 !important;
  }
  /* Chat list: 14px regular, section labels small and muted */
  ${P} .portal-sidebar :is(.portal-session-title, .portal-agent-name, .portal-machine-name) {
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  ${P} .portal-sidebar .portal-section-label {
    font-size: 12px !important;
    color: var(--ui-text-tertiary, var(--portal-sidebar-meta)) !important;
  }
  /* Messages: 15px / 1.6 (prose, lists, user bubbles) */
  ${P} [data-zone-pane='workspace'] :is(p, li, [data-slot='aui_directive-text'], .aui-md, [data-slot='aui_user-message'] *) {
    font-size: 15px !important;
    line-height: 1.6 !important;
  }
  /* Composer text matches the messages */
  ${P} [data-redesigned-composer] :is([data-slot='composer-rich-input'], .portal-composer-placeholder-word) {
    font-size: 15px !important;
  }

  /* Model + effort pills: small, quiet metadata */
  ${P} [data-redesigned-composer] :is([aria-label^='Model'], [aria-label^='Effort']),
  ${P} [data-redesigned-composer] :is([aria-label^='Model'], [aria-label^='Effort']) span {
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 16px !important;
    color: var(--ui-text-tertiary, var(--ui-text-secondary)) !important;
  }
  ${P} [data-redesigned-composer] :is([aria-label^='Model'], [aria-label^='Effort']):hover,
  ${P} [data-redesigned-composer] :is([aria-label^='Model'], [aria-label^='Effort']):hover span {
    color: var(--ui-text-primary) !important;
  }
  ${P} [data-redesigned-composer] :is([aria-label^='Model'], [aria-label^='Effort']) {
    padding-inline: 6px 4px !important;
  }

  /* ================= One highlight colour ================= */
  /* The theme has two accent tones: a saturated fill (--portal-surface-brand, #0000f2 on blue)
     and a lighter ink (--portal-text-brand, the purple #8585ff). Use the ink everywhere. */
  ${P} {
    --portal-surface-brand: var(--portal-text-brand) !important;
    --portal-sidebar-count-fill: color-mix(in srgb, var(--portal-text-brand) 18%, transparent) !important;
  }

  /* Glass (translucent sidebar): the app paints the window with a translucent band whose width it
     computes for its own layout, which goes stale with our thinner rail and lets the desktop show
     through part of the window. Repaint it from the real chat-list edge (--ol-glass-end, set in JS). */
  ${P}[data-hermes-glass][data-ol-glass-end] body {
    background-image: linear-gradient(to right,
      color-mix(in srgb, var(--portal-surface-canvas) 71%, transparent) var(--ol-glass-end),
      var(--ol-canvas-solid, #0d1117) var(--ol-glass-end)) !important;
  }

  /* ================= Composer: compact card ================= */
  ${P} [data-redesigned-composer] [data-slot='composer-surface'] {
    padding: 4px 5px 6px !important; /* 6 = 4 + the 2px edge */
  }
  ${P} [data-redesigned-composer] [data-slot='composer-root'] button[data-slot='tooltip-trigger'] {
    min-height: 0 !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-root'] :is([aria-label='Add files or links'], [aria-label='Dictate'], [aria-label='Stop'], [aria-label^='Send'], [aria-label^='Voice'][aria-label$='mode'], [aria-label^='Start voice']) {
    width: 30px !important;
    height: 30px !important;
    min-width: 30px !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-root'] [aria-label='Voice options'] {
    height: 30px !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-root'] :is([aria-label^='Model'], [aria-label^='Effort']) {
    height: 28px !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-rich-input'] {
    min-height: 30px !important;
    padding-block: 5px !important;
  }
  /* Card fill reaches the bottom edge (the app leaves 2px for the spectrum line, which read as a
     black stripe once the line is hidden); the busy line is drawn on top of it instead. */
  ${P} [data-redesigned-composer] [data-slot='composer-surface'] > div[aria-hidden] {
    bottom: 0 !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-surface'] {
    padding-bottom: 4px !important;
  }
  /* Every trailing control (mic, voice options, send / voice-mode / stop) 30px and centred,
     so nothing is clipped by the row's overflow */
  ${P} [data-redesigned-composer] :is([data-slot='composer-trailing-actions'], [data-slot='portal-composer-voice'], [data-slot='composer-tools']) {
    align-items: center !important;
    align-self: center !important;
    margin-block: 0 !important;
    padding-block: 0 !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-trailing-actions'] button:not([aria-label='Voice options']) {
    width: 30px !important;
    height: 30px !important;
    min-width: 30px !important;
    min-height: 0 !important;
  }
  /* One centred row: the app bottom-aligns the grid (align-items:end), so a taller control
     (the dictation waveform pill) pushed everything below the card's centre line */
  ${P} [data-redesigned-composer] [data-slot='portal-composer-body'] {
    align-items: center !important;
    /* While dictating the text field collapses, but its empty grid row + row gap stayed and
       pushed the controls 4px down. No gap, and the rows sit in the middle. */
    row-gap: 0 !important;
    align-content: center !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-root'] {
    padding-block: 0 !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-drag-region'] {
    display: none !important;
  }
  ${P} [data-redesigned-composer] [data-slot='portal-composer-voice'] > *,
  ${P} [data-redesigned-composer] [data-slot='portal-composer-voice'] [class*='dictation'] {
    max-height: 30px !important;
  }
  ${P} [data-redesigned-composer] [data-slot='composer-trailing-actions'] button :is(svg, .codicon) {
    max-width: 16px;
    max-height: 16px;
  }

  /* ================= Composer edge: only while the agent works ================= */
  /* Idle: no edge. Busy (the Stop button is showing): theme accent with a slow moving glare,
     one sweep per spinner turn (--portal-motion-spin). */
  ${P} .portal-composer-edge {
    opacity: 0 !important;
  }
  ${P} [data-slot='composer-root']:has([aria-label='Stop']) .portal-composer-edge {
    opacity: 1 !important;
    /* longhands only: an !important background-position would freeze the animation */
    background-color: var(--portal-text-brand, var(--portal-focus-ring-color, #8585ff)) !important;
    /* warm amber glare melting into the accent, like the app's "self-improvement" label */
    background-image: linear-gradient(90deg, transparent 0%, transparent 20%, color-mix(in srgb, var(--ol-glare, #e8a24a) 55%, transparent) 38%, var(--ol-glare, #e8a24a) 50%, color-mix(in srgb, var(--ol-glare, #e8a24a) 55%, transparent) 62%, transparent 80%, transparent 100%) !important;
    background-size: 40% 100% !important;
    background-repeat: no-repeat !important;
    animation: ol-edge-glare calc(var(--portal-motion-spin, 1.2s) * 1.5) linear infinite;
    height: 1px !important;
    /* fade in/out over the first and last 5% so the line never meets the rounded corners */
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 5%, #000 95%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0%, #000 5%, #000 95%, transparent 100%);
  }
  @keyframes ol-edge-glare {
    from { background-position: -70% 0; }
    to { background-position: 170% 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    ${P} [data-slot='composer-root']:has([aria-label='Stop']) .portal-composer-edge { animation: none; }
  }

  /* The big New chat row: hidden (each agent row has its own +, and ⌘T / ⌘N) */
  ${P} .portal-sidebar .portal-new-session {
    display: none !important;
  }

  /* ================= Expanded nav: starts below the band too ================= */
  ${NAV}[data-collapsed='false'].portal-rail {
    padding-top: calc(${BAND} + 8px) !important;
  }

  /* Expanded nav: the "Hermes Agent" wordmark small enough to fit beside the logo and search */
  ${NAV}[data-collapsed='false'] .portal-nav-brand {
    font-size: 14px !important;
    font-weight: 500 !important;
    letter-spacing: 0 !important;
    text-transform: none !important;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
    font-family: var(--portal-font-body) !important;
  }

  /* ================= Thin icon strip (collapsed state) ================= */
  ${P}[data-global-nav-collapsed='true'] {
    --portal-rail-width: ${RAIL} !important;
    --portal-rail-reserve: ${RAIL} !important;
    --global-nav-width: ${RAIL} !important;
  }
  ${NAVC}.portal-rail {
    width: ${RAIL} !important;
    min-inline-size: 0 !important;
    padding: calc(${BAND} + 8px) 0 8px !important;
    gap: 2px !important;
    --portal-rail-button: 2rem;
    --portal-rail-glyph: 1rem;
    --portal-rail-gap: 2px;
  }
  /* Header: only the collapse/expand toggle, small and neutral */
  ${NAVC} .portal-nav-header {
    justify-content: center !important;
    padding-inline: 0 !important;
    margin-bottom: 0.25rem !important;
    height: 2rem !important;
  }
  ${NAVC} :is(.portal-nav-brand, .portal-nav-search-btn) {
    display: none !important;
  }
  ${NAVC} .portal-nav-wing-badge {
    width: 2rem !important;
    height: 2rem !important;
    background-color: transparent !important;
    color: var(--portal-nav-ink) !important;
    border-radius: 6px !important;
    opacity: 0.7;
  }
  ${NAVC} button.portal-nav-wing-badge:hover {
    background-color: var(--portal-nav-fill-hover) !important;
    opacity: 1;
  }
  ${NAVC} .portal-nav-wing-glyph {
    transform: translate(-50%, -50%) rotate(15deg) scale(0.12) !important;
  }
  /* Destination rows: 32px squares, 16px glyphs, no labels */
  ${NAVC} .portal-rail-group {
    gap: 2px !important;
    align-items: center !important;
  }
  ${NAVC} .portal-nav-row {
    width: 2rem !important;
    height: 2rem !important;
    margin-inline: auto !important;
    padding-inline: 0 !important;
    gap: 0 !important;
    justify-content: center !important;
    align-self: center !important;
    border-radius: 6px !important;
  }
  ${NAVC} :is(.portal-nav-row-label, .portal-nav-row-count) {
    display: none !important;
  }
  ${NAVC} .portal-nav-row-icon,
  ${NAVC} .portal-nav-row-icon .codicon[class*='codicon-'],
  ${NAVC} .portal-nav-row-icon svg {
    width: 1rem !important;
    height: 1rem !important;
    font-size: 1rem !important;
  }
  /* The pixel settings cog is drawn edge to edge (16px of ink) while the other rail glyphs leave
     a 1px margin (13.3px of ink): scale it down to the same optical size */
  ${NAV} svg[data-pixel-icon='settings-cog'] {
    transform: scale(0.833);
  }
  ${NAVC} .portal-rail-divider {
    inline-size: 1rem !important;
  }
  ${NAVC} .portal-rail-foot .portal-nav-row,
  ${NAVC} .portal-chrome-button {
    inline-size: 2rem !important;
    block-size: 2rem !important;
    border-radius: 6px !important;
  }
}
`

/* ---------------- Band icons injected into the chat list head ---------------- */

// Pixelarticons glyphs (MIT, Gerrit Halfmann) on the set's 24-unit grid, same as the app's own icons.
/* The window band is 60 screen px: follow the UI zoom so it stays 60 at ⌘+ / ⌘− */
function zoomOf() {
  const z = window.outerWidth && window.innerWidth ? window.outerWidth / window.innerWidth : 1
  return Math.round(z * 100) / 100 || 1
}

function syncZoom() {
  const z = String(zoomOf())
  const root = document.documentElement
  if (root.style.getPropertyValue('--ol-z') !== z) root.style.setProperty('--ol-z', z)
}

function syncGlass() {
  const root = document.documentElement
  // exact colour behind the conversation pane, used to fill its header band
  const bodyImg = getComputedStyle(document.body).backgroundImage
  // body colour first: in light mode <html> keeps a stale dark background
  const bodyBg = getComputedStyle(document.body).backgroundColor
  const fill = bodyImg === 'none'
    ? (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' ? bodyBg : getComputedStyle(root).backgroundColor)
    : (root.style.getPropertyValue('--ol-canvas-solid') || '')
  if (fill && root.style.getPropertyValue('--ol-band-fill') !== fill) root.style.setProperty('--ol-band-fill', fill)
  if (!root.hasAttribute('data-hermes-glass')) return
  const ws = document.querySelector("[data-zone-pane='workspace']")
  if (!ws) return
  const end = `${Math.round(ws.getBoundingClientRect().left)}px`
  if (root.style.getPropertyValue('--ol-glass-end') !== end) root.style.setProperty('--ol-glass-end', end)
  if (!root.hasAttribute('data-ol-glass-end')) {
    // remember the app's own solid canvas colour (the right-hand stop of its gradient)
    const m = getComputedStyle(document.body).backgroundImage.match(/,\s*(color\([^)]*\)|rgba?\([^)]*\))\s*[\d.]+px\)\s*$/)
    if (m) root.style.setProperty('--ol-canvas-solid', m[1])
    root.setAttribute('data-ol-glass-end', '')
  }
}

/* Advanced mode's open status bar: span it across the chat pane that holds the composer (the
   focused one in a split), so its centred chips sit right under the composer. No composer on
   screen: clear the marks and the CSS falls back to the app's lifted frame. */
let sbPane = null
let sbObserver = null
function clearStatusBar() {
  const root = document.documentElement
  root.removeAttribute('data-ol-sb')
  root.style.removeProperty('--ol-sb-l')
  root.style.removeProperty('--ol-sb-r')
}
function syncStatusBar() {
  const root = document.documentElement
  if (!root.hasAttribute('data-portal-status-bar')) return clearStatusBar()
  // the chat surfaces on screen (each holds one composer); a split: the one being typed in
  const panes = [...document.querySelectorAll('[data-chat-surface]')].filter(
    p => p.getBoundingClientRect().width > 0
  )
  const pane = panes.find(p => p.contains(document.activeElement)) ||
    panes.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]
  if (!pane) return clearStatusBar()
  if (pane !== sbPane) {
    sbPane = pane
    sbObserver?.disconnect()
    sbObserver?.observe(pane)
  }
  const r = pane.getBoundingClientRect()
  const l = `${Math.round(r.left + 8)}px`
  const rr = `${Math.round(window.innerWidth - r.right + 8)}px`
  if (root.style.getPropertyValue('--ol-sb-l') !== l) root.style.setProperty('--ol-sb-l', l)
  if (root.style.getPropertyValue('--ol-sb-r') !== rr) root.style.setProperty('--ol-sb-r', rr)
  if (!root.hasAttribute('data-ol-sb')) root.setAttribute('data-ol-sb', '')
}

function syncLayout() {
  syncZoom()
  syncGlass()
  syncStatusBar()
}

function clearLayout() {
  const root = document.documentElement
  for (const v of ['--ol-z', '--ol-band-fill', '--ol-glass-end', '--ol-canvas-solid']) root.style.removeProperty(v)
  root.removeAttribute('data-ol-glass-end')
  clearStatusBar()
}

/* ---------------- Style on/off ---------------- */

function applyStyle(on) {
  let el = document.getElementById(STYLE_ID)
  if (!on) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = CSS
}

export default {
  id: ID,
  name: 'Hermes Minimalist',
  register(ctx) {
    const isOn = () => ctx.storage.get('enabled', true) !== false
    let stopResize = null
    let stopTick = null
    let rootObserver = null
    const startSync = () => {
      if (stopTick) return
      // the status bar follows its pane at once: opening it (⌘⇧S), the sidebar or a preview
      sbObserver = new ResizeObserver(() => syncStatusBar())
      rootObserver = new MutationObserver(() => syncStatusBar())
      rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portal-status-bar'] })
      syncLayout()
      // zoom and theme changes don't fire a dedicated event: resize + a light poll
      stopResize = ctx.addEventListener(window, 'resize', () => syncLayout())
      stopTick = ctx.setInterval(() => syncLayout(), 1000)
    }
    const stopSync = () => {
      stopResize?.()
      stopTick?.()
      stopResize = stopTick = null
      sbObserver?.disconnect()
      rootObserver?.disconnect()
      sbObserver = rootObserver = null
      sbPane = null
      clearLayout()
    }

    const setOn = on => {
      applyStyle(on)
      if (on) startSync()
      else stopSync()
    }
    setOn(isOn())

    ctx.register({
      id: 'toggle-style',
      area: PALETTE_AREA,
      data: {
        id: 'toggle-style',
        label: 'Minimalist layout: on/off',
        run: () => {
          const next = !isOn()
          ctx.storage.set('enabled', next)
          setOn(next)
          host.notify({ kind: 'info', message: `Minimalist layout ${next ? 'on' : 'off'}` })
        }
      }
    })

    ctx.onDispose(() => {
      stopSync()
      applyStyle(false)
    })
  }
}
