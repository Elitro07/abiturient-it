from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil
P=Path(__file__).resolve().parents[1]
# In isolated environments inline local assets into a browser document.
html=(P/'index.html').read_text(); html=html.replace('<link rel="stylesheet" href="css/style.css">','<style>'+ (P/'css/style.css').read_text()+'</style>')
for f in ['content','game','ui']:
    html=html.replace(f'<script defer src="js/{f}.js"></script>','')
html=html.replace('</body>',''.join('<script>'+ (P/f'js/{f}.js').read_text()+'</script>' for f in ['content','game','ui'])+'</body>')
html=html.replace('<img src="assets/logo.svg" alt="">','<span aria-hidden="true">◉</span>')
init="Object.defineProperty(window,'localStorage',{value:{data:{},setItem(k,v){this.data[k]=v},getItem(k){return this.data[k]||null}}});"
html=html.replace('<head>','<head><script>'+init+'</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium') or None,args=['--no-sandbox'])
    for width in [320,375,390,430]:
        page=browser.new_page(viewport={'width':width,'height':844}); errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
        def click(action):page.locator(f'[data-action="{action}"]').click()
        def select(k,v):page.locator(f'[data-change="{k}"]').select_option(v)
        def fit():assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,page.evaluate('Game.state.screen'))
        fit();click('start');click('next');click('desktop:browser');click('next');click('tool:editor');click('submit');assert page.locator('.achievement-notice').is_visible();fit();click('next');click('next')
        for i in [0,1,2]:click(f'pick:{i}')
        click('submit');click('next');select('day','Вторник');select('subject','Информатика');click('submit');click('next');click('delete:6');click('submit');assert page.locator('.achievement-notice').is_visible();fit();click('next');click('next')
        for i in [0,1,2]:click(f'pick:{i}')
        click('submit');click('next');select('label','Найти кабинет');select('target','room');click('try-button');click('submit');click('next');click('choice:0');click('submit');click('next');click('next');
        for i in [1,2,0]:click(f'order:{i}')
        click('run-order');click('submit');click('next');
        for _ in range(2):
            select('first','empty');select('second','schedule');click('run:0');click('run:3');click('submit');click('next')
        fit();click('launch');click('demo:Расписание');select('demo-day','Воскресенье');assert page.get_by_text('В воскресенье занятий нет. Хорошего отдыха!').is_visible();click('demo:home');click('demo:Кабинеты');assert page.get_by_text('Кабинет 307').is_visible();click('demo:home');click('demo:Предметы');assert page.get_by_text('Физика').is_visible();click('next');assert page.evaluate('Game.scores().total')==10;fit();click('interest:2');click('review');assert page.locator('.badge-reason').count()==4;fit();assert not errors,errors
        print('PASS width',width);page.close()
    page=browser.new_page(viewport={'width':320,'height':844}); errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
    click('start');click('next');click('next')
    bad=['browser',[0,1,3],['Понедельник','Информатика'],1,[0,1,3],['Подробнее','home'],1,[0,1,2],['schedule','empty'],['schedule','empty']]
    for i,answer in enumerate(bad):
        q=f'q{i+1:02}'
        if page.evaluate('Game.state.screen')!=q:click('next')
        assert page.evaluate('Game.state.screen')==q
        assert page.evaluate('([q,a])=>Game.submit(q,a)',[q,answer]);assert page.locator('.feedback.learn').is_visible();fit();click('help');assert page.locator('.feedback.success').is_visible();fit()
        if i in (0,3,6,9):assert page.locator('.achievement-notice').is_visible()
        click('next')
    click('launch');click('next');assert page.evaluate('Game.scores().total')==0;assert page.locator('.badge-card.earned').count()==4;click('review');fit();assert not errors,errors
    print('PASS all incorrect + help + feedback + badges at 320px')
    browser.close()
