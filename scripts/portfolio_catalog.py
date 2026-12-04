"""Render the editable project catalog into portable, accessible HTML."""
from html import escape
import json
import re
from pathlib import PurePosixPath

STAR = '<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><path d="M40 8v64M8 40h64M17 17l46 46M17 63l46-46" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>'

ARROW = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 19 19 5M6 5h13v13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

EXPLORE_ACTION = f'<span class="cover-action" aria-hidden="true">Explore project {ARROW}</span>'

def device_markup(project, cover_class='catalog-image', cover_alt=''):
    e = lambda value: escape(str(value), quote=True)
    screen = project['deviceScreen']
    return (f'<div class="device-preview-frame">'
            f'<img class="{e(cover_class)}" src="{e(project["image"])}" alt="{e(cover_alt)}" width="1536" height="1024" loading="lazy" decoding="async">'
            f'<div class="device-scroll-window" aria-hidden="true"><img class="device-scroll-content" src="{e(project.get("previewDesign", project["originalDesign"]))}" alt="" width="{screen["sourceWidth"]}" height="{screen["sourceHeight"]}" loading="lazy" decoding="async"></div></div>')

def artwork(project):
    brand = escape(project['brand'])
    if project.get('mobilePresentation'):
        return ('<img class="catalog-image" src="' + escape(project['image'], quote=True) +
                '" alt="" width="1200" height="800" loading="lazy" decoding="async">')
    if project.get('deviceScreen'):
        return device_markup(project)
    if project.get('image'):
        alt = project.get('imageAlt', '') if project['category'] == 'Logo Design' else ''
        return f'<img class="catalog-image" src="{escape(project["image"], quote=True)}" alt="{escape(alt, quote=True)}" loading="lazy">'
    art = project['art']
    if art == 'finance':
        return f'<div class="catalog-window finance-preview"><div class="preview-head"><b>{brand}<i>®</i></b><span>Overview · Activity</span></div><div class="preview-finance"><div><small>YOUR EVERYDAY, AT A GLANCE</small><strong>₹24,850<span>.00</span></strong><div class="preview-bars"><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="preview-credit"><span>{brand} / everyday</span><b>•••• 2048</b><small>Made for a little more clarity.</small></div></div></div>'
    if art == 'focus':
        return f'<div class="catalog-window focus-preview"><div class="preview-head"><b>{brand}<i>{STAR}</i></b><span>A fresh start.</span></div><h4>A little less noise.<br>A little more focus.</h4><div class="preview-task"><i></i>Start with a good idea</div><div class="preview-task"><i></i>Make something meaningful</div><div class="preview-task"><i></i>Leave room to explore</div></div><span class="preview-asterisk">{STAR}</span>'
    if art == 'health':
        return f'<div class="catalog-window health-preview"><div class="preview-head"><b>{brand}<i>+</i></b><span>Care, made simpler.</span></div><h4>A little care.<br>A lot of difference.</h4><div class="preview-care"><span class="medical-cross"></span><div><b>A good day to feel better.</b><small>Your next appointment · 10:30 AM</small></div><span>{ARROW}</span></div><div class="preview-health-stats"><div><span>♡</span><small>Your wellbeing</small></div><div><span>+</span><small>Here for you</small></div></div></div>'
    if art == 'food':
        return f'<div class="preview-food-copy"><b>{brand}<span>✳</span></b><h4>Good food.<br>Good mood.</h4><small>A little goodness, every day.</small></div><div class="catalog-phone"><div class="preview-island"></div><b>{brand}</b><small>Fresh finds for you.</small><div class="preview-produce"><span></span><i></i><b></b></div><strong>The seasonal edit</strong><div class="preview-product-tiles"><i></i><i></i></div></div>'
    if art == 'home':
        return f'<div class="home-preview"><div class="preview-head"><b>{brand}<i>⌂</i></b><span>Spaces for living.</span></div><h4>Find your<br>somewhere.</h4><svg class="preview-house" viewBox="0 0 280 220"><path d="M28 98 140 24l112 74v115H28Z" fill="#f5ead7"/><path d="M12 104 140 18l128 86" fill="none" stroke="#688364" stroke-width="12" stroke-linejoin="round"/><path d="M65 120h45v48H65Zm105 0h45v48h-45Z" fill="#9bb492"/><path d="M125 142h35v71h-35Z" fill="#d99d6b"/><path d="M12 214h256" stroke="#688364" stroke-width="3"/></svg><div class="preview-home-label"><span>A place to belong.</span><b>Explore spaces ↗</b></div></div>'
    if art == 'shop':
        return f'<div class="catalog-window shop-preview"><div class="preview-head"><b>{brand}<i>●</i></b><span>Considered essentials.</span></div><h4>Less, but<br>a little better.</h4><div class="preview-shop-products"><div><i></i><small>The everyday edit</small></div><div><i></i><small>Made to stay</small></div><div><i></i><small>A small pleasure</small></div></div></div>'
    if art == 'learn':
        return f'<div class="learn-preview"><div class="preview-head"><b>{brand}<i>✦</i></b><span>Stay curious.</span></div><h4>Your next<br>good beginning.</h4><div class="preview-books"><span></span><span></span><span></span></div><div class="preview-lesson"><span>01 / A LITTLE CURIOSITY</span><b>Learn something new today.</b><small>One thoughtful step at a time. ↗</small></div></div>'
    return f'<div class="travel-preview"><div class="preview-head"><b>{brand}<i>↗</i></b><span>Go a little further.</span></div><h4>Take the<br>scenic route.</h4><div class="preview-landscape"><span class="preview-sun"></span><i></i><b></b><span class="preview-road"></span></div><div class="preview-travel-label"><span>A fresh perspective.</span><b>Find your escape ↗</b></div></div>'

def render_featured_projects(html, projects, featured_ids):
    """Keep the home cards and their detail data in the same configured order."""
    lookup = {project['id']: project for project in projects}
    if len(featured_ids) != 3 or len(set(featured_ids)) != 3 or any(key not in lookup for key in featured_ids):
        raise ValueError('Home features must contain three unique catalog project IDs.')
    featured = [lookup[key] for key in featured_ids]
    categories = {'Website Design': ('web', 'Web UI'), 'Mobile App': ('app', 'Mobile App UI'),
                  'Games': ('game', 'Mobile Game UI')}
    cards = []
    for index, project in enumerate(featured):
        e = lambda value: escape(str(value), quote=True)
        kind, label = categories[project['category']]
        headline = project['title'].partition(' — ')[2] or project['title']
        if project.get('deviceScreen'):
            art_class = 'portfolio-device-art'
            preview = device_markup(project, 'portfolio-device-cover', project.get('imageAlt', ''))
            badge = '' if project['id'] == 'easyprops' else f'<span class="cover-index">{index + 1:02d} / WEBSITE DESIGN</span>'
        elif project.get('mobilePresentation'):
            art_class = 'portfolio-app-art'
            preview = (f'<img class="portfolio-app-cover" src="{e(project["image"])}" '
                       f'alt="{e(project.get("imageAlt", project["brand"]))}" width="1200" height="800" loading="lazy" decoding="async">')
            badge = ''
        else:
            raise ValueError(f'Home project {project["id"]} has no supported presentation.')
        featured_class = ' featured-project' if index == 0 else ''
        cards.append(f'''<article class="project-card{featured_class} reveal" data-category="{kind}">
              <div class="project-art {art_class}" data-device-project="{e(project['id'])}">{preview}<button class="project-preview" type="button" data-project="{e(project['id'])}" aria-label="Explore {e(project['brand'])} {label.lower()}">{EXPLORE_ACTION}</button>{badge}</div>
              <div class="project-meta"><div><p class="project-type">{e(project['brand'])} / {label}</p><h3>{e(headline)}</h3><p>{e(project['summary'])}</p></div><button type="button" class="project-open" data-project="{e(project['id'])}" aria-label="Read {e(project['brand'])} project details">{ARROW}</button></div>
            </article>''')
    pattern = r'(<div class="project-grid">).*?(</div>\s*<div class="portfolio-cta\b)'
    html, replacements = re.subn(pattern, lambda m: m[1] + '\n' + '\n'.join(cards) + '\n          ' + m[2], html, count=1, flags=re.S)
    if replacements != 1:
        raise ValueError('Home featured-project grid boundary was not found.')
    return html, featured


def portfolio_preview(project, root):
    def optimized(path):
        source = PurePosixPath(path)
        preview = source.with_name(f'{source.stem}-web.webp').as_posix()
        return preview if (root / preview).is_file() else path

    preview = dict(project)
    if project.get('image'):
        preview['image'] = optimized(project['image'])
    if project.get('originalDesign'):
        preview['previewDesign'] = optimized(project['originalDesign'])
    if project.get('mobilePresentation'):
        presentation = project['mobilePresentation']
        screens = []
        for screen in presentation['screens']:
            if screen.get('enhancedSource'):
                enhancement = screen['enhancedSource']
                screen = {**screen, 'enhancedSource': {**enhancement, 'previewImage': optimized(enhancement['image'])}}
            screens.append(screen)
        preview['mobilePresentation'] = {**presentation, 'screens': screens}
    return preview


def render_catalog(html, root):
    projects = json.loads((root / 'assets/data/portfolio-projects.json').read_text())
    projects = [portfolio_preview(project, root) for project in projects]
    ids = [project['id'] for project in projects]
    if len(ids) != len(set(ids)):
        raise ValueError('Project IDs must be unique.')
    categories = ('Mobile App', 'Website Design', 'Logo Design', 'Games')
    if any(project['category'] not in categories for project in projects):
        raise ValueError('Unknown portfolio category.')
    filters = ['<button class="portfolio-filter is-selected" type="button" aria-pressed="true" data-category="all">All</button>']
    for category in categories:
        label = escape(category, quote=True)
        filters.append(f'<button class="portfolio-filter" type="button" aria-pressed="false" data-category="{label}">{label}</button>')
    cards = []
    for index, project in enumerate(projects):
        e = lambda key: escape(str(project[key]), quote=True)
        portfolio_card = project.pop('portfolioCard', None)
        card_copy = portfolio_card or project
        title = escape(card_copy['title'])
        summary = escape(card_copy['summary'])
        industry = escape(card_copy['industry'])
        discipline = card_copy['discipline']
        role = card_copy.get('role') or project.get('role') or project.get('caseStudy', {}).get('role') or project['discipline']
        extra = f'<div style="margin-top: 10px; color: var(--muted); font-size: var(--text-sm);"><strong>My role</strong> {escape(role)}</div>'
        search_terms = [card_copy['title'], project['brand'], card_copy['industry'], discipline, card_copy['summary'], role]
        if portfolio_card:
            tags = escape(' · '.join(portfolio_card['tags']))
            extra += f'<div style="margin-top: 6px; color: var(--muted); font-size: 15px; font-weight: 600;">{tags}</div>'
            search_terms.extend(portfolio_card['tags'])
        search = escape(' '.join(search_terms).casefold(), quote=True)
        badge = 'Demo concept' if project.get('sample') else escape(project.get('label', project['discipline']))
        art = artwork(project)
        if index < 2:
            art = art.replace('loading="lazy"', 'loading="eager"')
        preview = ''
        details = ''
        artwork_attributes = ''
        if project['category'] != 'Logo Design':
            artwork_attributes = f' data-device-project="{e("id")}" aria-hidden="true"'
            preview = f'<button class="project-preview" type="button" data-project="{e("id")}" aria-label="Explore {e("brand")} project">{EXPLORE_ACTION}</button>'
            details = f'<button class="catalog-open" type="button" data-project="{e("id")}" aria-label="Read {e("brand")} project details">{ARROW}</button>'
        cards.append(f'''<article class="catalog-card reveal" data-category="{e('category')}" data-search="{search}" id="project-{e('id')}">
          <div class="catalog-art art-{e('art')}"><div class="catalog-artwork"{artwork_attributes}>{art}</div><span class="catalog-demo">{badge}</span>{preview}</div>
          <div class="catalog-meta"><div><p class="catalog-category">{industry} <span> / {escape(discipline)}</span></p><h2 tabindex="-1">{title}</h2><p class="catalog-summary">{summary}</p>{extra}</div>{details}</div>
        </article>''')
    html = re.sub(r'(<div id="portfolio-filters"[^>]*>).*?(</div>)', lambda m: m[1] + '\n' + '\n'.join(filters) + '\n' + m[2], html, count=1, flags=re.S)
    html = re.sub(r'(<div id="portfolio-grid"[^>]*>).*?(</div>\s*<div id="portfolio-empty")', lambda m: m[1] + '\n' + '\n'.join(cards) + '\n' + m[2], html, count=1, flags=re.S)
    payload = json.dumps(projects,ensure_ascii=False).replace('<', r'\u003c').replace('>', r'\u003e')
    return re.sub(r'(<script id="portfolio-catalog"[^>]*>).*?(</script>)', lambda m: m[1] + payload + m[2], html, count=1, flags=re.S)
