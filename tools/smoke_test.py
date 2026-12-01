"""Test automatique de bout en bout (navigateur headless).

Usage :  python3 tools/smoke_test.py            (teste ./index.html)
         python3 tools/smoke_test.py URL        (teste une autre adresse)

Vérifie : aucune erreur JavaScript, 4 niveaux joués jusqu'au bout, onglet « Mes erreurs » (avec explication), cartes mémoire,
cours, fenêtre « Revoir la leçon », mode nuit, choix de page, 6 choix par QCM,
aucune réponse qui déborde, et aucune question semblable dans les 40 dernières.
Nécessite : pip install playwright + un Chrome/Chromium (CHROME=/chemin/vers/chrome).
"""
import asyncio, os, sys, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else (ROOT / 'index.html').as_uri()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

async def answer(pg):
    if await pg.query_selector('.opt'):
        await pg.click('.opt')
    elif await pg.query_selector('#inp'):
        await pg.fill('#inp', 'x'); await pg.click('#f .btn')
    else:
        t = await pg.query_selector('#src .t')
        if t: await t.click()
        await pg.click('#val')

async def main():
    problems = []
    async with async_playwright() as p:
        kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
        b = await p.chromium.launch(args=['--no-sandbox', '--allow-file-access-from-files'], **kw)
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: problems.append('Erreur JS : ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(700)
        await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(700)
        await pg.click('#to'); await pg.click('[data-pick="23"]'); await pg.wait_for_timeout(300)
        seen = []
        for diff in ['easy', 'medium', 'hard', 'easy']:
            await pg.click(f'.seg[data-key=diff] button[data-v={diff}]')
            await pg.click('.seg[data-key=count] button[data-v="40"]')
            await pg.click('#go')
            for i in range(40):
                if await pg.query_selector('.rescard'): break
                seen.append(await pg.evaluate("JSON.parse(localStorage.getItem('m1recent:guest')||'[]').slice(-1)[0]"))
                n = await pg.evaluate("document.querySelectorAll('.opt').length")
                if n and n != 6: problems.append(f'QCM avec {n} choix')
                await pg.wait_for_timeout(150)
                over = await pg.evaluate("[...document.querySelectorAll('.opt .ot')].filter(e=>e.scrollWidth>e.clientWidth+1).length")
                if over: problems.append('Texte de réponse qui déborde')
                await answer(pg)
                if i % 9 == 0 and await pg.query_selector('[data-sheet]'):
                    await pg.click('[data-sheet]'); await pg.wait_for_timeout(250)
                    await pg.click('.sheet .x'); await pg.wait_for_timeout(250)
                await pg.click('#nx')
            await pg.click('#set')  # « Changer les réglages » (« Nouvelle série » relance directement)
        rep = sum(1 for i, k in enumerate(seen) if k in seen[max(0, i - 40):i])
        if rep: problems.append(f'{rep} question(s) répétée(s) dans une fenêtre de 40')
        # Cartes mémoire : ouvrir, retourner, « Je savais » / « À revoir »
        await pg.click('#tab-cards'); await pg.wait_for_timeout(200)
        await pg.click('#fcgo'); await pg.wait_for_timeout(200)
        for k in range(4):
            await pg.click('#fc'); await pg.wait_for_timeout(120)
            await pg.click('#fcok' if k % 2 else '#fcagain'); await pg.wait_for_timeout(80)
        if not await pg.query_selector('#fc'): problems.append('Cartes : la carte ne s\'affiche pas')
        await pg.click('#fcquit')
        await pg.click('#tab-err'); await pg.wait_for_timeout(200)
        if await pg.evaluate("document.querySelectorAll('.errc').length") < 1: problems.append('Mes erreurs : liste vide')
        await pg.click('details.ew > summary'); await pg.wait_for_timeout(150)
        if not await pg.query_selector('details.ew[open] .why'): problems.append('Mes erreurs : explication absente')
        await pg.click('#tab-cours')
        if await pg.evaluate("document.querySelectorAll('details.les').length") != 23: problems.append('Cours : il ne montre pas 23 leçons')
        # prénom facultatif : ouvrir le lien discret, entrer un prénom, l'historique invité est repris
        await pg.click('#tab-train'); await pg.click('details.pf > summary')
        await pg.fill('#nm', 'Test'); await pg.click('#lf .btn'); await pg.wait_for_timeout(300)
        await pg.click('#tab-err'); await pg.wait_for_timeout(200)
        if await pg.evaluate("document.querySelectorAll('.errc').length") < 1: problems.append('Prénom : erreurs invité non reprises')
        await pg.click('#tab-train'); await pg.click('#out'); await pg.wait_for_timeout(200)
        await pg.click('#theme'); await pg.click('#tab-train')
        await pg.click('.seg[data-key=pick] button[data-v=page]')
        await pg.click('#pp'); await pg.click('#pok')
        await pg.click('.seg[data-key=pick] button[data-v=lesson]')
        print(f'{len(seen)} questions jouées.')
        await b.close()
    if problems:
        print('PROBLÈMES :\n- ' + '\n- '.join(dict.fromkeys(problems))); sys.exit(1)
    print('Tout est OK ✔')

asyncio.run(main())
