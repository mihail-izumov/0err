# -*- coding: utf-8 -*-
# GR-32 · D-379. Сборка данных кадра сторис. Гоняет АГЕНТ в чате по фразе
# «сделай сториз» (регламент — РЕГЛАМЕНТ.md рядом). Михаил числа руками
# не вносит: чекапы, сигналы и разборы читаются из контура данных,
# календарь — из ссылки на месяц, которую Михаил присылает в чат.
#
# Выход — данные.js рядом (генерат: руками не правится, пересобирается
# этой командой). Генератор.html подхватывает его тегом <script src>.
#
# Запуск:  python3 сборка.py [--контур ПУТЬ] [--сегодня ГГГГ-ММ-ДД]
#          календарь — месяц самого Ранскеила из «Контроля дня» Ротора (D-1430);
#          python3 сборка.py "<ссылка с #m=…>" — месяц другого бизнеса из Трека, как до 27.10
# Числа:   python3 сборка.py --числа   — только счётчики и телеметрия сайта, без кадра
#          и без ссылки месяца; копия уходит на Ультру, на 0err.ru и в дверь x.gderost.ru
# Карта площадок — docs/телеметрия/00-САЙТЫ.md (фраза «обнови телеметрию всех сайтов»).
# Тест:    python3 сборка.py --тест   (фикстура — тестовая ссылка Михаила от 20.08)
#
# С 27.10.2026 (D-1429) кадр берёт числа из ЕДИНОЙ ТЕЛЕМЕТРИИ САЙТОВ —
#   app/src/data/runscaleCounters.js, того же файла, что показывают gderost.ru
#   и ultra.runscale.ru. Сборка сперва обновляет его из контура тем же шагом,
#   что --числа (refresh_site, вместе с копией на Ультре и на 0err), потом читает оттуда
#   только то, что рисует кадр (read_site_numbers): чекапы, сигналы и разборы
#   из COUNTERS с их срезом и TELEMETRY.businesses для «Растём вместе».
#   Прочтения, оценки, ясность и польза, недели и задачи в кадр не идут.
#   До 27.10 кадр считал свои числа сам, и «вместе» у него было своим
#   определением (D-373): кадр и сайты расходились. Источники ниже — это
#   источники самой телеметрии.
#
# Источники и почему именно они:
#   · чекапы  = boom-cmd-daily-front.xlsx · лист stats · метрика checkups —
#     то же число, что на Главной b00m-cmd.ru: считается контуром автоматически;
#   · сигналы = лист daily_signals, число карточек «сигнал дня» паркам (строки
#     с парком). До 07.10.2026 здесь стояла метрика stats.signals — реестр
#     замечаний системе S-NN в журнале чекапов: он перестал расти 04.08 и
#     держал плитку на 29, тогда как на витрине «сигналы» — карточки паркам
#     (слово Михаила 07.10: «Сигналы паркам», UL-13 Ультры);
#   · разборы = встречи из ДВУХ журналов, каждый читает его собственный
#     читатель (D-1270, 09.10.2026): журнал разборов сети парков
#     `signals/reviews_*.md` — `tools/reviews_master.py` контура, все строки,
#     как на Главной b00m-cmd.ru; плюс встречи Фокуса из журнала gderost
#     `docs/фокус/клиенты/ЖУРНАЛ-разборов.md` — `tools/фокус.py`. До 09.10
#     число бралось из листа reviews витрины daily-front.xlsx: витрину
#     пересобирает только полный прогон контура, и разбор, занесённый после
#     обеда, не доезжал до сайта; встречи Фокуса не читались вовсе;
#   · «растём вместе» = парки текущего месяца в daily_days + сам Ранскейл +
#     бизнесы Трека (пока 0 — сбор не ведётся, D-373);
#   · календарь = ссылка месяца из Трека, формат app/src/composables/
#     shareLink.js v1; распаковка повторена дословно в нужной части.
#     Меняется формат ссылки — правится и этот файл, в тот же прогон.
#
# Контроль честности:
#   · счётчики контура не убывают: новое значение меньше прошлого из
#     данные.js — сборка останавливается и называет расхождение;
#   · свежесть контура: файл старше 48 часов — сборка останавливается,
#     сперва утренний забор в контуре, потом кадр;
#   · провенанс каждого числа пишется в данные.js и виден в генераторе.

import argparse
import base64
import datetime as dt
import glob
import json
import os
import re
import subprocess
import sys

def _gderost_root(here):
    """Корень gderost. Папка мастерской лежит в social_media, вызов из gderost идёт по ссылке."""
    via_tools = os.path.dirname(os.path.dirname(here))
    marker = os.path.join(via_tools, 'app', 'src', 'data', 'runscaleCounters.js')
    if os.path.basename(via_tools) == 'gderost' and os.path.isfile(marker):
        return via_tools
    real = os.path.realpath(here)
    work = os.path.dirname(os.path.dirname(os.path.dirname(real)))
    return os.path.join(work, 'runscale', 'gderost')


HERE = os.path.dirname(os.path.abspath(__file__))
SOCIAL = os.path.dirname(HERE)
# Часы кадра — Самара: оболочка ассистента живёт в UTC, и «собрано» уезжало на четыре часа назад.
from zoneinfo import ZoneInfo
SAMARA = ZoneInfo('Europe/Samara')
OUT = os.path.join(HERE, 'данные.js')
LOG = os.path.join(HERE, 'ЖУРНАЛ-запусков.md')
# Витринные счётчики сайта: три числа COUNTERS — генерат этой сборки (D-380).
# Истина — контур; «с какого конца ни зайди», числа сходятся, потому что
# конец один. TRACK (бизнесы на Треке) сборка НЕ трогает: другое определение.
GDEROST = _gderost_root(HERE)
RUNSCALE = os.path.dirname(GDEROST)
WORK = os.path.dirname(RUNSCALE)
COUNTERS_JS = os.path.join(GDEROST, 'app', 'src', 'data', 'runscaleCounters.js')
MARKET_JS = os.path.join(GDEROST, 'app', 'src', 'data', 'marketCase.js')

FUN_CYCLE = ('#FFD60A', '#FF0080', '#C5F946')


def plural_ru(n, one, few, many):
    n = abs(int(n))
    n10, n100 = n % 10, n % 100
    if n10 == 1 and n100 != 11:
        return one
    if 2 <= n10 <= 4 and not (12 <= n100 <= 14):
        return few
    return many


def read_forecast(kontur, today):
    """Процент прогноза текущего месяца сети парков из месячной строки net_summary."""
    try:
        import openpyxl
    except ImportError:
        return None
    path = os.path.join(kontur, 'boom-cmd-daily-front.xlsx')
    if not os.path.isfile(path):
        return None
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    month = today.strftime('%Y-%m')
    best, best_d = None, ''
    for r in wb['net_summary'].iter_rows(values_only=True):
        if not r or r[0] != 'month' or not r[1]:
            continue
        d = r[1].date().isoformat() if hasattr(r[1], 'date') else str(r[1])[:10]
        if not d.startswith(month):
            continue
        text = ' '.join(str(x) for x in r[3:6] if x)
        # Только «прогноз … = N %». Соседний «−83 %» и процент парка сюда не входят:
        # у декабря прогноз пока вилкой, без одного процента.
        found = re.findall(r'прогноз[^%]{0,40}=\s*(\d+)\s*%', text, flags=re.I)
        if found and d >= best_d:
            best_d, best = d, int(found[-1])
    wb.close()
    return best


def read_market_case():
    """Виджет «Игровые парки» — те же числа, что на gderost.ru и ultra.runscale.ru."""
    if not os.path.isfile(MARKET_JS):
        sys.exit(f'✗ Нет marketCase.js: {MARKET_JS}')
    text = open(MARKET_JS, encoding='utf-8').read()
    m = re.search(r"export const CASE = \{([\s\S]*?)\n\}", text)
    assert m, 'marketCase.js сменил форму: нет CASE'
    block = m.group(1)

    def num(key):
        mm = re.search(rf"\n  {key}: (-?\d+)", block)
        assert mm, f'в CASE нет {key}'
        return int(mm.group(1))

    asof = re.search(r"\n  asOf: '(\d{4}-\d{2}-\d{2})'", block)
    return {
        'asOf': asof.group(1) if asof else '',
        'junToOct': num('junToOct'),
        'planOct': num('planOct'),
        'faceGrowth': num('faceGrowth'),
        'plaqueFrom': '11 месяцев',
        'plaqueCaption': '25→26',
        'growthFrom': '5 месяцев',
        'growthTail': 'рост выручки',
        'faceLabel': 'ноябрь',
        'factLabel': 'план/факт',
    }


def fun_accent(today):
    return FUN_CYCLE[today.toordinal() % len(FUN_CYCLE)]


def tagline_ru(checkups, signals, revs):
    return 'Рост не ждет.'

MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль',
          'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']

# Тестовая ссылка Михаила (20.08.2026): месяц «апрапр», план 456 765,
# дни 1–4 и 16, факт 47 000. Живой формат — лучшая фикстура.
TEST_LINK = ('https://gderost.ru/#m=eyJ2IjoxLCJyIjoiZiIsImMiOiLQsNC_0YDQsNC_0YAiLCJ1Ijoi'
             '0LDQv9GA0LDQv9GA0LDQv9GAIiwibSI6IjIwMjYtMDgiLCJ0Ijo0NTY3NjUsImciOjM1MDAwMDAs'
             'ImsiOlswLjg1LDAuOSwwLjk1LDEsMS4yLDEuMTUsMC45NV0sImtzIjoicHJlc2V0Iiwia2kiOiJk'
             'ZWZhdWx0Iiwia2YiOiIiLCJkIjpbWzEsMTAwMDAsMTY5NzEuODgyMDY3ODUxMzc3XSxbMiw1MDAw'
             'LDE0MDIwLjI1MDQwMzg3NzIyNF0sWzMsMzAwMDAsMTI1NDQuNDM0NTcxODkwMTQ4XSxbNCwyMDAw'
             'LDEzMjgyLjM0MjQ4Nzg4MzY4N10sWzE2LDAsMTQwMjAuMjUwNDAzODc3MjI0XV0sImoiOltbMTYs'
             'MCwwLCJvdXQiLCIyMDI2LTA4LTE3Il0sWzEsMTQ3MzgxLDAsIm91dCIsIjIwMjYtMDgtMTciXSxb'
             'MiwxNTIyMTMsMTQ3MzgxLCJvdXQiLCIyMDI2LTA4LTE3Il0sWzMsMzU3MTE1LDE1MjIxMywicmVj'
             'b3JkIiwiMjAyNi0wOC0xNyJdLFs0LDMwMzA1MiwzNTcxMTUsInJlY29yZCIsIjIwMjYtMDgtMTci'
             'XV19')


def find_kontur(arg):
    """Контур данных: аргумент → путь на маке → монтирование в песочнице."""
    candidates = []
    if arg:
        candidates.append(arg)
    candidates.append('/Users/mihailizumov/work-2026/boombastic/boom-cmd-data')
    candidates += sorted(glob.glob('/sessions/*/mnt/boom-cmd-data'))
    for c in candidates:
        if os.path.isfile(os.path.join(c, 'boom-cmd-daily-front.xlsx')):
            return c
    sys.exit('✗ Контур данных не найден. Укажи путь: --контур /путь/к/boom-cmd-data')


def read_kontur(kontur, today):
    try:
        import openpyxl
    except ImportError:
        sys.exit('✗ Нет openpyxl. Поставить: pip install openpyxl --break-system-packages')
    path = os.path.join(kontur, 'boom-cmd-daily-front.xlsx')
    mtime = dt.datetime.fromtimestamp(os.path.getmtime(path))
    age_h = (dt.datetime.now() - mtime).total_seconds() / 3600
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)

    stats = {r[0]: r[1] for r in wb['stats'].iter_rows(values_only=True) if r[0] != 'metric'}
    checkups = int(stats['checkups'])
    signals = sum(1 for r in list(wb['daily_signals'].iter_rows(values_only=True))[1:] if r[0])

    park, focus = read_reviews(kontur, today)
    review_dates = sorted(park + focus)
    revs = len(review_dates)

    month = today.strftime('%Y-%m')
    parks = {r[0] for r in wb['daily_days'].iter_rows(values_only=True)
             if r[0] and r[0] != 'park' and str(r[1]) == month}
    together = len(parks) + 1  # + сам Ранскейл; Трек пока 0 (D-373)

    iso = lambda v: v.date().isoformat() if hasattr(v, 'date') else str(v)[:10]
    cards = {(r[0], iso(r[2]))
             for r in list(wb['daily_signals'].iter_rows(values_only=True))[1:] if r[0]}

    # Срез — дата последнего дня, за который в контуре выпущена дневная сводка
    # (15.10.2026). До этого бралось максимальное `data_asof` по всем строкам, но
    # с 10.10 дневные строки контура приходят без этой колонки, и максимум падал
    # на время правки недельной или месячной строки: сайт три дня стоял «на 12.10»,
    # хотя дни 12 и 13 октября в контуре уже были.
    net_days = [r for r in wb['net_summary'].iter_rows(values_only=True) if r and r[0] == 'day' and r[1]]
    asof = max((iso(r[1]) for r in net_days), default='')
    month_days = {int(iso(r[1])[8:10]) for r in net_days if iso(r[1]).startswith(month)}
    wb.close()
    return {
        'checkups': checkups, 'signals': signals, 'revs': revs, 'review_dates': review_dates,
        'revs_park': len(park), 'revs_focus': len(focus),
        'together': together, 'parks': sorted(parks), 'cards': cards,
        'month_days': month_days,
        'mtime': mtime.strftime('%Y-%m-%d %H:%M'), 'age_h': age_h, 'asof': str(asof),
    }


def _module(name, path):
    import importlib.util
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def read_reviews(kontur, today):
    """Разборы витрины (D-1270): встречи сети парков + встречи Фокуса.

    Свой разбор журналов здесь не пишется — каждый журнал читает его
    собственный читатель: журнал контура — `reviews_master.read()` (только
    чтение, контур материнский), журнал Фокуса — `фокус.читать_журнал()`.
    Встреча Фокуса считается состоявшейся по полю «дата» не позже сегодня.
    Ошибка в любом журнале останавливает сборку: молча пропущенная встреча
    — это неправдивое число на сайте."""
    rm_path = os.path.join(kontur, 'tools', 'reviews_master.py')
    if not os.path.isfile(rm_path):
        sys.exit('✗ В контуре нет tools/reviews_master.py — разборы сети читать нечем.')
    rows, problems = _module('reviews_master', rm_path).read(os.path.join(kontur, 'signals'))
    if problems:
        sys.exit('✗ Журнал разборов контура с ошибками:\n' + '\n'.join(problems))
    park = [dt.date.fromisoformat(r['дата']) for r in rows]
    fk_path = os.path.join(GDEROST, 'tools', 'фокус.py')
    if not os.path.isfile(fk_path):
        sys.exit('✗ Нет tools/фокус.py — встречи Фокуса читать нечем.')
    fk = _module('фокус', fk_path)
    meetings, _ = fk.читать_журнал()
    focus = []
    for m in meetings:
        d = fk.дата(m['поля'].get('дата', ''))
        if d is None:
            sys.exit(f"✗ Журнал Фокуса: у {m['код']} нет даты в виде ДД.ММ.ГГГГ.")
        if d <= today:
            focus.append(d)
    return park, focus


def unpack_link(link):
    """Фрагмент #m=… → состояние месяца. Формат shareLink.js v1."""
    m = re.search(r'#m=([A-Za-z0-9_\-]+)', link or '')
    if not m:
        sys.exit('✗ В ссылке нет месяца: нужен адрес с #m=… из Трека (Прогресс → отправка).')
    code = m.group(1)
    code += '=' * (-len(code) % 4)
    try:
        p = json.loads(base64.urlsafe_b64decode(code).decode('utf-8'))
    except Exception:
        sys.exit('✗ Ссылка не читается: фрагмент повреждён.')
    if p.get('v') != 1 or not p.get('m'):
        sys.exit('✗ Ссылка другой версии — сборка знает версию 1 (shareLink.js).')
    return p


def _week(Y, M, today, entered, carry_upto=0):
    """Неделя кадра: сегодняшний день месяца, понедельник и точки (D-369: точки —
    внесённость, не светофор). Одна функция на оба календаря — ссылки и Ранскеила."""
    dim = (dt.date(Y + (M == 12), M % 12 + 1, 1) - dt.timedelta(days=1)).day
    same = (today.year, today.month) == (Y, M)
    today_dd = today.day if same else dim
    dow_today = dt.date(Y, M, today_dd).weekday()  # 0 = Пн
    mon_dd = today_dd - dow_today
    marks = []
    for k in range(7):
        dd = mon_dd + k
        if dd < 1 or dd > dim:
            marks.append('')
        elif dd in entered:
            marks.append('f')       # внесён
        elif dd <= carry_upto:
            marks.append('c')       # закрыт стартовой суммой
        elif dd < today_dd:
            marks.append('due')     # прошёл без цифры — долг
        else:
            marks.append('')        # впереди
    return dim, today_dd, dow_today, mon_dd, marks


def calendar_from(p, today):
    Y, M = map(int, str(p['m']).split('-'))
    target = float(p.get('t') or 0)

    entered = {int(x[0]) for x in (p.get('d') or [])}
    fact = sum(float(x[1]) or 0 for x in (p.get('d') or []))
    carry_upto, carry_amount = 0, 0.0
    if p.get('y'):
        carry_upto = int(str(p['y'][0])[8:10])
        carry_amount = float(p['y'][1]) or 0
    fact += carry_amount

    dim, today_dd, dow_today, mon_dd, marks = _week(Y, M, today, entered, carry_upto)
    return {
        'mo': MONTHS[M - 1], 'left': dim - today_dd,
        'pct': round(100 * fact / target) if target > 0 else 0,
        'd1': mon_dd, 'nowi': dow_today + 1, 'marks': marks,
        'chip': str(p.get('c') or 'Ранскеил'),
        'mode': 'growth' if p.get('r') == 'g' else 'full',
    }


def read_ranskeil_month():
    """Месяц самого Ранскеила — «Контроль дня» Ротора (D-1312, D-1315): ядро Трека
    computeMini через tools/трек.mjs на оплатах мастерплана. Вход собирает только
    tools/пмк.py (Н-44), второго сборщика здесь нет (D-1430)."""
    root = os.path.dirname(os.path.dirname(HERE))
    sys.dont_write_bytecode = True
    pmk = _module('пмк', os.path.join(root, 'tools', 'пмк.py'))
    d = pmk.контур_трека(pmk.контур_мастерплана())
    if not isinstance(d, dict) or d.get('ошибка') or 'm' not in d:
        sys.exit('✗ Контроль дня Ранскеила не собрался: '
                 + str((d or {}).get('ошибка') if isinstance(d, dict) else d))
    return d


def calendar_from_track(d, today):
    """Календарь кадра из Контроля дня Ранскеила, той же формы, что calendar_from (D-1430).
    Точки — внесённость: прошедшие дни Ранскеила закрыты всегда (учёт оплат полный),
    сегодняшний — только если сегодня была оплата. Процент — выручка месяца к цели."""
    Y, M = map(int, str(d['DATA']['month']).split('-'))
    mm = d['m']
    entered = {int(x['dd']) for x in mm['days'] if x.get('full')}
    dim, today_dd, dow_today, mon_dd, marks = _week(Y, M, today, entered)
    T = float(mm.get('T') or 0)
    r = d.get('ранскеил') or {}
    return {
        'mo': MONTHS[M - 1], 'left': dim - today_dd,
        'pct': round(100 * float(mm.get('realizedRev') or 0) / T) if T > 0 else 0,
        'd1': mon_dd, 'nowi': dow_today + 1, 'marks': marks,
        'chip': 'Ранскеил', 'mode': 'Контроль дня Ранскеила',
        'src': (f"календарь — Контроль дня Ранскеила (Ротор, ядро Трека): оплат {r.get('продано', 0)} "
                f"из {r.get('цель', 0)}, закрыт по {mm.get('lastFact') or '—'}"),
    }


MONTH_IDS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun',
             'jul', 'aug', 'sep', 'oct', 'nov', 'dec']


def read_telemetry(kontur, cards):
    """Телеметрия «Ультры» из свода сдач (D-382): прочтения и оценки сигналов.

    Правила — те же, что у счёта пользы в контуре: строки source='test'
    и ретро-даты (RETRO: в журнале пользы) исключаются — ретро-карточку
    физически нельзя было прочитать. Последняя оценка пары (парк, день)
    перезаписывает предыдущую. Точка ряда — средняя оценка дня по паркам.
    Доля прочтений = прочитанные карточки ÷ выпущенные с появления отметок."""
    import openpyxl
    svod = os.path.join(kontur, 'boom-cmd-inbox-СВОД.xlsx')
    if not os.path.isfile(svod):
        sys.exit('✗ Нет свода сдач boom-cmd-inbox-СВОД.xlsx — телеметрию считать не из чего.')
    retro = set()
    j = os.path.join(kontur, 'docs', 'ЖУРНАЛ-польза-сигналов.md')
    if os.path.isfile(j):
        for line in open(j, encoding='utf-8'):
            if line.strip().startswith('RETRO:'):
                retro |= set(re.findall(r'\d{4}-\d{2}-\d{2}', line))
    wb = openpyxl.load_workbook(svod, read_only=True, data_only=True)
    iso = lambda v: v.date().isoformat() if hasattr(v, 'date') else str(v)[:10]
    rows = lambda n: list(wb[n].iter_rows(values_only=True))[1:]
    reads = {(r[1], iso(r[2])) for r in rows('signal_reads')
             if (r[3] or '') != 'test' and iso(r[2]) not in retro}
    smap = {}
    for r in sorted(rows('signal_scores'), key=lambda x: str(x[0])):
        if (r[4] or '') != 'test' and iso(r[2]) not in retro and r[3] is not None:
            smap[(r[1], iso(r[2]))] = float(r[3])
    wb.close()
    return telemetry_calc(reads, smap, cards, retro)


def telemetry_calc(reads, smap, cards, retro):
    """Чистый счёт: (прочтения, оценки, выпущенные карточки) → числа витрины."""
    first_read = min((d for _, d in reads), default=None)
    issued = {(p, d) for p, d in cards
              if first_read and d >= first_read and d not in retro}
    reads_rate = round(len(issued & reads) / len(issued), 2) if issued else 0
    by_day = {}
    for (p, d), s in smap.items():
        by_day.setdefault(d, []).append(s)
    months, dates = {}, {}
    for d in sorted(by_day):
        ym = d[:7]
        months.setdefault(ym, []).append(round(sum(by_day[d]) / len(by_day[d]), 1))
        dates.setdefault(ym, []).append(d)
    # Даты точек едут рядом с оценками (U-118, его слово 09.10: «исправь
    # дашборд октября — по нему не понятно»): без них две оценки месяца
    # рисовались ровной линией во всю ширину, и не было видно, за какие дни.
    series = [{'id': MONTH_IDS[int(ym[5:7]) - 1], 'label': MONTHS[int(ym[5:7]) - 1],
               'values': vals, 'dates': dates[ym]} for ym, vals in sorted(months.items())]
    return {'readsRate': reads_rate, 'signalScores': series,
            'issued': len(issued), 'read': len(issued & reads), 'retro': sorted(retro)}


def _focus_closed(card):
    """Дата закрытия задачи RS-NN — первая строка хода «ДД.ММ — Готово…».
    Снимков статусов у контура задач gderost нет; ход и есть его журнал.
    Год берётся у даты создания карточки; строка хода раньше создания — уже
    следующий год. Строки нет — None: подставленная дата всегда дала бы
    «в срок» и покрасила замер (то же правило у контура)."""
    made = card.get('создано') or ''
    for h in card.get('ход', []):
        if h.get('когда') and h.get('что', '').startswith('Готово'):
            dd, mm = (int(x) for x in h['когда'].split('.'))
            year = int(made[:4]) if made else dt.date.today().year
            d = dt.date(year, mm, dd)
            if made and d < dt.date.fromisoformat(made):
                d = dt.date(year + 1, mm, dd)
            return d
    return None


def read_focus_outcome(today):
    """Встречи Фокуса для связки «после разбора» (D-1271): дата, оценки
    ясности, задачи встречи и закрытые в срок. Журнал читает `фокус.py`,
    реестр задач — `задачи.py`; правило «в срок» — то же, что у контура:
    Готово и дата закрытия не позже срока, задача без срока, закрытая, — в срок."""
    fk = _module('фокус', os.path.join(GDEROST, 'tools', 'фокус.py'))
    zd = _module('задачи', os.path.join(GDEROST, 'tools', 'задачи.py'))
    meetings, _ = fk.читать_журнал()
    cards = {c['код']: c for c in zd.прочитать()[0]}
    out = []
    for m in meetings:
        f = m['поля']
        d = fk.дата(f.get('дата', ''))
        if d is None or d > today:
            continue
        clar, use = fk.оценка(f.get('ясность')), fk.оценка(f.get('польза'))
        if clar is None or use is None:
            sys.exit(f"✗ Журнал Фокуса: у {m['код']} ясность или польза не число 0–10, не «ждёт» и не «—».")
        total = on_time = 0
        for code in fk.список(f.get('задачи', '')):
            c = cards.get(code)
            if c is None:
                sys.exit(f"✗ Журнал Фокуса: у {m['код']} задача {code}, которой нет в docs/задачи/ЗАДАЧИ.md.")
            total += 1
            if c['статус'] == 'Готово':
                due, closed = c['срок'], _focus_closed(c)
                if not due or (closed and closed <= dt.date.fromisoformat(due)):
                    on_time += 1
        out.append({'дата': d.isoformat(), 'ясность': [clar] if isinstance(clar, int) else [],
                    'польза': [use] if isinstance(use, int) else [],
                    'всего': total, 'в_срок': on_time, 'откуда': 'Фокус ' + m['код']})
    return out


def _outcome_window(stream, okno, min_votes):
    """Скользящая связка по последним `okno` встречам потока: те же правила,
    что `окно()` контура, — константы берутся у контура, здесь только сумма."""
    last = sorted(stream, key=lambda b: b['дата'])[-okno:]
    votes = [v for b in last for v in b['ясность']]
    use = [v for b in last for v in b.get('польза', [])]
    return {
        'разборов': len(last),
        'с': last[0]['дата'] if last else None,
        'ясность': round(sum(votes) / len(votes), 1) if votes else None,
        'ясность_оценок': len(votes),
        'польза': round(sum(use) / len(use), 1) if use else None,
        'польза_оценок': len(use),
        'задач_всего': sum(b['всего'] for b in last),
        'задач_в_срок': sum(b['в_срок'] for b in last),
        'публикуем': len(votes) >= min_votes,
        'публикуем_пользу': len(votes) >= min_votes and len(use) >= min_votes,
        'встречи': [b.get('откуда', 'сеть') + ' ' + b['дата'] for b in last],
    }


def read_review_outcome(kontur, today=None):
    """Связка «после разбора»: ясность и задачи, закрытые в срок.

    Разборы сети — счётом самого контура (D-383): `ocenki_razborov.py`
    импортируется как модуль и только читает; по разборам берутся его же
    оценки, исключения «предмет: не тот» и выполнение задач. С 09.10.2026
    (D-1271, слово Михаила «влить в общую связку») в тот же поток встают
    встречи Фокуса, и окно — последние четыре встречи обоих журналов.
    Окно и порог публикации — константы контура (`ОКНО`, `МИН_ОЦЕНОК`).
    Страж: без встреч Фокуса сумма обязана совпасть с `окно()` контура,
    иначе сборка останавливается — значит, правило контура поменялось."""
    today = today or dt.date.today()
    script = os.path.join(kontur, 'tools', 'ocenki_razborov.py')
    if not os.path.isfile(script):
        sys.exit('✗ В контуре нет tools/ocenki_razborov.py — связку разборов считать нечем.')
    oc = _module('ocenki_razborov', script)
    razbory = oc.по_разборам()
    rows, _ = oc.read_ocenki()
    park = []
    for b in razbory:
        mine = [r for r in rows if r['дата'] == b['дата'] and oc.в_среднее(r)]
        votes = [oc.итог(r, 'ясность') for r in mine if oc.итог(r, 'ясность') is not None]
        use = [oc.итог(r, 'польза') for r in mine if oc.итог(r, 'польза') is not None]
        park.append({'дата': b['дата'], 'ясность': votes, 'польза': use,
                     'всего': b['выполнение']['всего'], 'в_срок': b['выполнение']['в_срок']})
    own = _outcome_window(park, oc.ОКНО, oc.МИН_ОЦЕНОК)
    ref = oc.окно(razbory)
    for key in ('ясность', 'ясность_оценок', 'польза', 'польза_оценок',
                'задач_всего', 'задач_в_срок', 'публикуем'):
        if own[key] != ref[key]:
            sys.exit(f"✗ Связка без Фокуса разошлась с контуром по «{key}»: {own[key]} против "
                     f"{ref[key]}. Правило ocenki_razborov.py поменялось — сверить, потом публиковать.")
    w = _outcome_window(park + read_focus_outcome(today), oc.ОКНО, oc.МИН_ОЦЕНОК)
    # С 09.10 на витрине вторым числом стоит польза, задачи в срок сняты
    # (U-117, его слово: «заменить задач закрыто в срок на виджет пользы»).
    # Обе оценки выходят вместе и только когда у каждой хватает оценок.
    pub = w['публикуем_пользу']
    return {
        'publish': pub,
        'clarity': w['ясность'] if pub else None,
        'usefulness': w['польза'] if pub else None,
        'votes': min(w['ясность_оценок'], w['польза_оценок']), 'need': oc.МИН_ОЦЕНОК,
        'from': '2026-08-14',
        'window': w['встречи'],
        'tasks': (w['задач_в_срок'], w['задач_всего']),
    }


def patch_outcome_text(text, o):
    """Чистая правка строки reviewOutcome. Непубликуемые числа в файл
    не пишутся вовсе: репозиторий публичный."""
    m = 'reviewOutcome: {'
    k = text.index(m)
    e = text.index('},', k) + 2
    js = lambda v: 'null' if v is None else ('true' if v is True else ('false' if v is False else repr(v).replace("'", chr(39))))
    line = (f"reviewOutcome: {{ publish: {'true' if o['publish'] else 'false'}, "
            f"clarity: {js(o['clarity'])}, usefulness: {js(o['usefulness'])}, "
            f"votes: {o['votes']}, need: {o['need']}, from: '{o['from']}' }},")
    return text[:k] + line + text[e:]


# ── Ряды по неделям и счётчик задач (U-105, слово Михаила 09.09: «дай график
# чекапов… по разборам тоже дай график за последние 2 месяца включая
# сентябрь; пока нет оценок — пусть будет видно спад; в карточке разборов
# счётчик задач»). Чекапы — по журналу, тот же структурный счёт, что даёт
# `stats.checkups`. Дата ряда — «день ГГГГ-ММ-ДД», если машина дописала
# заголовок задним числом (`chekap_zapis.py`): первая дата строки тогда
# день записи, и все пропущенные дни сели бы в одну неделю. Старый
# заголовок этой пометки не несёт — берётся первая дата «### Чекап №N — …».
# Разборы — по датам листа `reviews`; задачи — итог `boom-cmd-tasks.json`
# (генерат контура), запасной путь — строки мастера `workspace/ЗАДАЧИ.md`.
MONTH_IDS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август',
          'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']


def _week_rows(dates):
    """Даты → ряд недель: ISO-неделя, месяц по её четвергу, число."""
    from collections import Counter
    c = Counter()
    for d in dates:
        y, w, _ = d.isocalendar()
        c[(y, w)] += 1
    out = []
    for (y, w), n in sorted(c.items()):
        thu = dt.date.fromisocalendar(y, w, 4)
        out.append({'week': f'{y}-W{w:02d}', 'month': MONTH_IDS[thu.month - 1],
                    'from': dt.date.fromisocalendar(y, w, 1).isoformat(), 'n': n})
    return out


def checkup_header_date(rest):
    """Дата чекапа для ряда недель.

    «день ГГГГ-ММ-ДД» — закрытый день. Первая дата строки — когда заголовок
    дописали; у догона она одна на все прошлые дни. Старый заголовок пометки
    дня не несёт: берём первую дату."""
    day = re.search(r'день\s+(\d{4}-\d{2}-\d{2})', rest)
    if day:
        return dt.date.fromisoformat(day.group(1))
    found = re.search(r'(\d{4}-\d{2}-\d{2})', rest)
    return dt.date.fromisoformat(found.group(1)) if found else None


def read_weekly(kontur, review_dates):
    j = os.path.join(kontur, 'docs', 'ЖУРНАЛ-чекапов.md')
    text = open(j, encoding='utf-8').read() if os.path.isfile(j) else ''
    dates = []
    for m in re.finditer(r'(?m)^###\s*Чекап\s*№\s*\d+([^\n]*)', text):
        d = checkup_header_date(m.group(1))
        if d:
            dates.append(d)
    return {'checkups': _week_rows(dates), 'reviews': _week_rows(review_dates)}


def read_focus_tasks(today):
    """Задачи встреч Фокуса (D-1277): коды RS-NN из поля «задачи» журнала
    Фокуса у встреч не позже сегодня, без повторов. Журнал читает `фокус.py`,
    существование кода сверяется с реестром задач gderost через `задачи.py`."""
    fk = _module('фокус', os.path.join(GDEROST, 'tools', 'фокус.py'))
    zd = _module('задачи', os.path.join(GDEROST, 'tools', 'задачи.py'))
    known = {c['код'] for c in zd.прочитать()[0]}
    codes = []
    for m in fk.читать_журнал()[0]:
        d = fk.дата(m['поля'].get('дата', ''))
        if d is None or d > today:
            continue
        for code in fk.список(m['поля'].get('задачи', '')):
            if code not in known:
                sys.exit(f"✗ Журнал Фокуса: у {m['код']} задача {code}, которой нет в docs/задачи/ЗАДАЧИ.md.")
            if code not in codes:
                codes.append(code)
    return codes


def read_tasks(kontur, today=None):
    """Счётчик «Задачи» под разборами: задачи контура парков плюс задачи
    встреч Фокуса (D-1277, его слово 10.10: «сумма парки + ранскеил (разборы
    с Павлом)») — та же пара журналов, что у счётчика «Разборы» (D-1270)."""
    focus = read_focus_tasks(today or dt.date.today())
    p = os.path.join(kontur, 'boom-cmd-tasks.json')
    park = None
    if os.path.isfile(p):
        d = json.load(open(p, encoding='utf-8'))
        tot = d.get('итого', {})
        if tot.get('задач'):
            park = {'value': int(tot['задач']), 'open': int(tot.get('открыто', 0)), 'source': 'boom-cmd-tasks.json'}
    m = os.path.join(kontur, 'workspace', 'ЗАДАЧИ.md')
    if park is None and os.path.isfile(m):
        rows = re.findall(r'(?m)^\|\s*(?:OHT|PIT|IUN|NET)-\d+\s*\|', open(m, encoding='utf-8').read())
        park = {'value': len(rows), 'open': None, 'source': 'workspace/ЗАДАЧИ.md'}
    if park is None:
        sys.exit('✗ В контуре нет ни boom-cmd-tasks.json, ни workspace/ЗАДАЧИ.md — задачи считать не из чего.')
    return {'value': park['value'] + len(focus), 'open': park['open'],
            'park': park['value'], 'focus': len(focus),
            'source': f"{park['source']} {park['value']} + встречи Фокуса {len(focus)}"}


def patch_weekly_text(text, weekly, tasks):
    """Чистая правка: блок `weekly` в TELEMETRY и счётчик задач в COUNTERS."""
    i = text.index('export const TELEMETRY')
    m = 'weekly: {'
    assert m in text[i:], 'runscaleCounters.js сменил форму: нет блока weekly'
    k = text.index(m, i)
    e = text.index('\n  },', k) + len('\n  },')
    row = lambda r: f"      {{ week: '{r['week']}', month: '{r['month']}', from: '{r['from']}', n: {r['n']} }},"
    body = ('weekly: {\n    checkups: [\n' + '\n'.join(row(r) for r in weekly['checkups'])
            + '\n    ],\n    reviews: [\n' + '\n'.join(row(r) for r in weekly['reviews']) + '\n    ],\n  },')
    text = text[:k] + body + text[e:]
    j = text.index("key: 'tasks'")
    k = text.index('value: ', j) + len('value: ')
    e = text.index(' }', k)
    assert text[k:e].strip().isdigit(), 'у tasks на месте value не число'
    return text[:k] + str(tasks['value']) + text[e:]


def patch_telemetry_text(text, reads_rate, businesses, series):
    """Чистая правка TELEMETRY в runscaleCounters.js: readsRate, businesses,
    signalScores. reviewScores не трогается — публикация оценок разборов
    наружу ждёт решения владельца (стандарт держит пользу внутри)."""
    i = text.index('export const TELEMETRY')
    m = 'readsRate: '
    k = text.index(m, i) + len(m)
    e = text.index(',', k)
    text = text[:k] + f'{reads_rate:.2f}'.rstrip('0').rstrip('.') + text[e:]
    m = 'businesses: '
    k = text.index(m, i) + len(m)
    e = text.index(',', k)
    assert text[k:e].strip().isdigit(), 'у businesses на месте значения не число'
    text = text[:k] + str(businesses) + text[e:]
    m = 'signalScores: ['
    k = text.index(m, i) + len(m)
    # Закрытие блока — `],` на отступе блока: внутри строк месяца с 09.10
    # тоже есть `],` (массив values перед dates), первое попавшееся не годится.
    e = text.index('\n  ],', k) + 3
    body = ''.join(f"\n    {{ id: '{s['id']}', label: '{s['label']}', "
                   f"values: [{', '.join(f'{v:g}' for v in s['values'])}], "
                   f"dates: [{', '.join(repr(d) for d in s.get('dates', []))}] }},"
                   for s in series) + '\n  '
    return text[:k] + body + text[e:]


def patch_counters_text(text, checkups, signals, revs, asof):
    """Чистая правка runscaleCounters.js: три значения COUNTERS и его asOf.
    Адресные замены с якорями — падает громко, если файл сменил форму."""
    m = "export const COUNTERS = {\n  asOf: '"
    assert m in text, 'runscaleCounters.js сменил форму: нет блока COUNTERS'
    i = text.index(m) + len(m)
    text = text[:i] + asof + text[i + 10:]
    for key, vv in (('checkups', checkups), ('signals', signals), ('reviews', revs)):
        j = text.index(f"key: '{key}'")
        k = text.index('value: ', j) + len('value: ')
        e = text.index(' }', k)
        assert text[k:e].strip().isdigit(), f'у {key} на месте value не число'
        text = text[:k] + str(vv) + text[e:]
    return text


def read_site_numbers(text):
    """Что кадр берёт из единой телеметрии сайтов (D-1429): три счётчика COUNTERS,
    их срез и TELEMETRY.businesses. Остальное в файле кадру не нужно и не читается.
    Падает громко, если файл сменил форму. TRACK.businesses — другое число
    (ручное, шторкой больше не читается) и сюда не попадает."""
    m = re.search(r"export const COUNTERS = \{\s*asOf: '(\d{4}-\d{2}-\d{2})'", text)
    assert m, 'runscaleCounters.js сменил форму: нет COUNTERS.asOf'
    out = {'asOf': m.group(1)}
    for key, name in (('checkups', 'checkups'), ('signals', 'signals'), ('reviews', 'revs')):
        mm = re.search(r"key: '" + key + r"'[^}]*?value: (\d+)", text)
        assert mm, f'в COUNTERS нет числа {key}'
        out[name] = int(mm.group(1))
    mt = re.search(r"key: 'tasks'[^}]*?value: (\d+)", text)
    out['tasks'] = int(mt.group(1)) if mt else 0
    i = text.find('export const TELEMETRY = {')
    assert i != -1, 'runscaleCounters.js сменил форму: нет блока TELEMETRY'
    mb = re.search(r"\n  businesses: (\d+),", text[i:])
    assert mb, 'в TELEMETRY нет businesses'
    out['businesses'] = int(mb.group(1))
    return out


def sync_counters(k, today, tele):
    """Сайт и кадр говорят одни числа: COUNTERS и телеметрия — из контура."""
    if not os.path.isfile(COUNTERS_JS):
        print('⚠ runscaleCounters.js не найден — счётчики сайта не обновлены:', COUNTERS_JS)
        return
    old = open(COUNTERS_JS, encoding='utf-8').read()
    new = patch_counters_text(old, k['checkups'], k['signals'], k['revs'],
                              today.strftime('%Y-%m-%d'))
    new = patch_telemetry_text(new, tele['readsRate'], len(k['parks']),
                               tele['signalScores'])
    new = patch_outcome_text(new, tele['outcome'])
    if tele.get('weekly') and tele.get('tasks'):
        new = patch_weekly_text(new, tele['weekly'], tele['tasks'])
    if new == old:
        print('✓ runscaleCounters.js уже актуален')
        return
    with open(COUNTERS_JS, 'w', encoding='utf-8') as f:
        f.write(new)
    print(f"✓ runscaleCounters.js обновлён: {k['checkups']}/{k['signals']}/{k['revs']}, "
          f"срез {today} — ЗАКОММИТИТЬ через GitHub Desktop, иначе сайт отстанет")


def log_open_entries():
    if not os.path.isfile(LOG):
        return []
    return [l for l in open(LOG, encoding='utf-8').read().splitlines() if '⏳' in l]


def log_append(data):
    new_file = not os.path.isfile(LOG)
    with open(LOG, 'a', encoding='utf-8') as f:
        if new_file:
            f.write('# ЖУРНАЛ запусков «сделай сториз» (GR-32, D-380)\n\n'
                    '> Пишет сборка.py. Запись закрывается, когда Михаил подтвердил\n'
                    '> публикацию: агент спрашивает и гоняет '
                    '`python3 сборка.py --закрыть [ГГГГ-ММ-ДД]`.\n\n'
                    '| Собрано | Кадр | Публикация |\n|---|---|---|\n')
        f.write(f"| {data['built']} | {data['mo']} · {data['pct']} % · "
                f"чекапы {data['checkups']} · сигналы {data['signals']} · "
                f"разборы {data['revs']} · задачи {data.get('tasks', 0)} | ⏳ ждёт публикации |\n")


def log_close(when):
    if not os.path.isfile(LOG):
        sys.exit('✗ Журнала запусков ещё нет — закрывать нечего.')
    lines = open(LOG, encoding='utf-8').read().splitlines()
    idx = [i for i, l in enumerate(lines) if '⏳' in l]
    if not idx:
        sys.exit('✗ Открытых записей нет — все кадры уже отмечены.')
    lines[idx[-1]] = lines[idx[-1]].replace('⏳ ждёт публикации', f'✓ опубликован {when}')
    with open(LOG, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print(f'✓ запись закрыта: опубликован {when}. Открытых осталось: {len(idx) - 1}')


def prev_data():
    if not os.path.isfile(OUT):
        return None
    t = open(OUT, encoding='utf-8').read()
    m = re.search(r'window\.STORIS_DATA\s*=\s*(\{.*\});', t, re.S)
    return json.loads(m.group(1)) if m else None


FRAME_HEAD = (
    '// ГЕНЕРАТ сборки кадра сторис (GR-32, D-379). Руками не правится:\n'
    '// пересобирается командой  python3 сборка.py  (фраза «сделай сториз») — источники\n'
    '// и даты каждого числа записаны в provenance ниже.\n'
)


def write_frame(data):
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(FRAME_HEAD + 'window.STORIS_DATA = '
                + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')


def audit(data, site, k, tasks, market, forecast):
    """Сверка кадра с телеметрией. Ничего не пишет.

    Три стороны одного числа: кадр (данные.js), сайт (runscaleCounters.js)
    и свежий контур. Плюс рост и прогноз парков, срез, свежесть файла
    контура и строка провенанса. Каждая строка — имя и вердикт.
    """
    rows = []

    def add(ok, name, detail):
        rows.append({'ok': bool(ok), 'name': name, 'detail': detail})

    add(k['age_h'] <= 48, 'свежесть контура',
        f"файлу {k['age_h']:.0f} ч, от {k['mtime']}")
    live = {
        'checkups': k['checkups'], 'signals': k['signals'], 'revs': k['revs'],
        'tasks': tasks['value'],
    }
    labels = (('checkups', 'чекапы'), ('signals', 'сигналы'),
              ('revs', 'разборы'), ('tasks', 'задачи'))
    for key, label in labels:
        frame_n, site_n, live_n = data.get(key), site.get(key), live[key]
        add(isinstance(frame_n, int) and frame_n == site_n == live_n, label,
            f"кадр {frame_n} · сайт {site_n} · контур {live_n}")
    mkt = data.get('market') or {}
    add(mkt.get('junToOct') == market['junToOct'], 'рост парков',
        f"кадр {mkt.get('junToOct')} · CASE {market['junToOct']}")
    add(mkt.get('planOct') == market['planOct'], 'план/факт',
        f"кадр {mkt.get('planOct')} · CASE {market['planOct']}")
    add(forecast is not None and mkt.get('forecast') == forecast, 'прогноз',
        f"кадр {mkt.get('forecast')} · net_summary {forecast}")
    add(data.get('asOf') == site.get('asOf'), 'срез',
        f"кадр {data.get('asOf')} · сайт {site.get('asOf')}")
    head = (f"чекапы {data.get('checkups')} · сигналы {data.get('signals')} · "
            f"разборы {data.get('revs')} · задачи {data.get('tasks')}")
    add(any(str(line).startswith(head) for line in (data.get('provenance') or [])),
        'провенанс', 'числа кадра названы в «Откуда числа»')
    known = {'#FFD60A', '#FF0080', '#C5F946', '#6AA5FF'}
    add(str(data.get('accent', '')).upper() in known, 'цвет', str(data.get('accent')))
    return rows


def pack_check(rows, at):
    lines = [f"{'✓' if r['ok'] else '✗'} {r['name']}: {r['detail']}" for r in rows]
    return {'at': at, 'ok': all(r['ok'] for r in rows), 'lines': lines}


def live_metrics(kontur_arg):
    """Чтение контура и витрины парков без записи в счётчики сайта."""
    kontur = find_kontur(kontur_arg)
    today = dt.date.today()
    k = read_kontur(kontur, today)
    tasks = read_tasks(kontur, today)
    market = read_market_case()
    forecast = read_forecast(kontur, today)
    return k, tasks, market, forecast


def run_audit(kontur_arg):
    """--проверка: сверить кадр, сайт и контур, записать дату и вердикт в данные.js.
    Счётчики сайта не трогает."""
    data = prev_data()
    if not data:
        sys.exit('✗ данные.js не читается')
    site = read_site_numbers(open(COUNTERS_JS, encoding='utf-8').read())
    k, tasks, market, forecast = live_metrics(kontur_arg)
    rows = audit(data, site, k, tasks, market, forecast)
    at = dt.datetime.now(SAMARA).strftime('%Y-%m-%d %H:%M')
    data['check'] = pack_check(rows, at)
    write_frame(data)
    for line in data['check']['lines']:
        print(line)
    print(('✓ телеметрия и данные верные, проверки пройдены'
           if data['check']['ok'] else '✗ проверки не пройдены')
          + f" · {at}")
    if not data['check']['ok']:
        sys.exit(1)


def build(link, kontur_arg, today):
    # 1. Единая телеметрия сайтов — сперва свежая из контура, тем же шагом,
    #    что --числа (там же стража свежести контура и неубывания счётчиков).
    k, tele, asof = refresh_site(kontur_arg)
    # 2. Кадр берёт из неё только своё (D-1429).
    s = read_site_numbers(open(COUNTERS_JS, encoding='utf-8').read())
    cal = (calendar_from(unpack_link(link), today) if link
           else calendar_from_track(read_ranskeil_month(), today))
    market = read_market_case()
    forecast = read_forecast(find_kontur(kontur_arg), today)
    market['faceLabel'] = MONTHS[today.month - 1].lower()
    market['factLabel'] = 'прогноз'
    if forecast is not None:
        market['forecast'] = forecast
    # Пилюля кадра — большее из процентов блока парков на сайтах (план/факт и рост).
    # Ноль личного месяца Ранскеила в кадр не ставится.
    face = max(market['planOct'], market['junToOct'])
    days = k.get('month_days') or set()
    if days and not link:
        _, _, _, _, marks = _week(today.year, today.month, today, days)
        cal = dict(cal, pct=face, marks=marks)
    else:
        cal = dict(cal, pct=face)

    old = prev_data()
    if old:
        for key, name in (('checkups', 'чекапы'), ('signals', 'сигналы'), ('revs', 'разборы')):
            if s[key] < old.get(key, 0):
                sys.exit(f"✗ Счётчик «{name}» уменьшился: было {old[key]}, стало {s[key]}. "
                         'Счётчики не убывают — разберись, прежде чем публиковать.')

    accent = fun_accent(today)
    prov = [
        f"чекапы {s['checkups']} · сигналы {s['signals']} · разборы {s['revs']} · "
        f"задачи {s['tasks']} — единая телеметрия сайтов runscaleCounters.js · COUNTERS, срез {s['asOf']}",
        f"  в телеметрию из контура: чекапы — daily-front.xlsx · stats (файл от {k['mtime']}); "
        f"сигналы — daily_signals, карточки паркам; разборы — журнал сети {k['revs_park']} "
        f"+ встречи Фокуса {k['revs_focus']}",
        f"игровые парки — marketCase.js · CASE, срез {market['asOf']}: "
        f"+{market['junToOct']} % к июню; ноябрь по прогнозу "
        f"{market.get('forecast', '—')} % (net_summary, месяц)",
        cal.get('src') or f"календарь — ссылка месяца из Трека, режим {cal['mode']}, компания «{cal['chip']}»",
        f"цвет Фана — {accent} (индекс {(today.toordinal() % len(FUN_CYCLE))})",
    ]
    data = {
        'kind': 'day', 'built': dt.datetime.now(SAMARA).strftime('%Y-%m-%d %H:%M'),
        'asOf': s['asOf'], 'brand': 'Ранскеил Фан', 'accent': accent,
        'funHue': today.toordinal() % len(FUN_CYCLE),
        'chip': cal['chip'], 'mo': cal['mo'], 'left': cal['left'], 'pct': cal['pct'],
        'd1': cal['d1'], 'nowi': cal['nowi'], 'marks': cal['marks'],
        'market': market,
        'tagline': tagline_ru(s['checkups'], s['signals'], s['revs']),
        'checkups': s['checkups'], 'signals': s['signals'], 'revs': s['revs'],
        'tasks': s['tasks'],
        'event': {'label': '', 'num': '', 'sub': ''},
        'provenance': prov,
    }
    data['check'] = pack_check(
        audit(data, s, k, tele['tasks'], market, forecast), data['built'])
    if not data['check']['ok']:
        sys.exit('✗ Проверка кадра не пройдена:\n' + '\n'.join(data['check']['lines']))
    open_entries = log_open_entries()
    write_frame(data)
    print('✓ данные.js собран')
    for line in data['check']['lines']:
        print('  ·', line)
    print(f"✓ телеметрия и данные верные, проверки пройдены · {data['built']}")
    log_append(data)
    if open_entries:
        print(f'\n⚠ В журнале запусков {len(open_entries)} кадр(а) без отметки публикации —'
              '\n  спросить Михаила, вышли ли они, и закрыть: python3 сборка.py --закрыть [дата]')
    for line in prov:
        print('  ·', line)
    print(f"\nКадр: {data['mo']} · {data['pct']} % · осталось {data['left']} дн · "
          f"неделя с {data['d1']}-го · точки {data['marks']}")
    print(f"Плитки: чекапы {data['checkups']} · сигналы {data['signals']} · "
          f"разборы {data['revs']} · задачи {data['tasks']}")
    print(f"Парки: +{market['junToOct']} % · {market['planOct']} % план/факт · цвет {accent}")
    print('\nДальше: открыть генератор.html двойным щелчком → Скачать PNG → '
          'наклейка «Рост под контролем» → https://x.gderost.ru/launch/?from=instagram-runscale.')


def run_test():
    today = dt.date(2026, 8, 20)
    p = unpack_link(TEST_LINK)
    cal = calendar_from(p, today)
    checks = [
        (cal['mo'] == 'Август', 'месяц назван'),
        (cal['left'] == 11, 'осталось 31−20=11'),
        (cal['pct'] == 10, 'процент 47 000 / 456 765 → 10'),
        (cal['d1'] == 17, 'понедельник 17'),
        (cal['nowi'] == 4, 'сегодня четверг'),
        (cal['marks'] == ['due', 'due', 'due', '', '', '', ''],
         'дни 17–19 прошли без цифры (долг), сегодня и дальше пусто'),
        (cal['chip'] == 'апрапр', 'имя компании из ссылки'),
    ]
    # правка витринных счётчиков — чистая функция на фикстуре формы файла
    fx = ("export const TRACK = {\n  asOf: '2026-08-17',\n  businesses: 4,\n}\n"
          "export const COUNTERS = {\n  asOf: '2026-08-10',\n  items: [\n"
          "    { key: 'checkups', title: 'Проверки', forms: [], value: 59 },\n"
          "    { key: 'signals', title: 'Сигналы', forms: [], value: 29 },\n"
          "    { key: 'reviews', title: 'Разборы', forms: [], value: 12 },\n  ],\n}\n")
    fx2 = patch_counters_text(fx, 82, 29, 15, '2026-08-20')
    checks_extra = [
        ("value: 82" in fx2 and "value: 15" in fx2, 'счётчики витрины переписаны'),
        ("COUNTERS = {\n  asOf: '2026-08-20'" in fx2, 'срез COUNTERS обновлён'),
        ("TRACK = {\n  asOf: '2026-08-17'" in fx2, 'TRACK не тронут'),
    ]
    # кадр читает из телеметрии только своё (D-1429); TRACK.businesses 4 стоит раньше
    # TELEMETRY.businesses 3 и не должен попасть в «вместе»
    sn = read_site_numbers(fx2 + "export const TELEMETRY = {\n  readsRate: 0.5,\n  businesses: 3,\n}\n")
    try:
        read_site_numbers(fx2)
        loud = False
    except AssertionError:
        loud = True
    checks_extra += [
        (sn == {'asOf': '2026-08-20', 'checkups': 82, 'signals': 29, 'revs': 15, 'tasks': 0,
                'businesses': 3},
         'кадр берёт из телеметрии три счётчика, задачи, срез и TELEMETRY.businesses (не TRACK)'),
        (loud, 'без блока TELEMETRY чтение падает громко'),
    ]
    launch_sample = (
        '<p class="lead">1 чекап, 2 сигнала,<br>3 разбора – и мы растём.</p>'
        '<div class="tile"><b>СИГНАЛЫ</b><strong>0</strong><span>0</span></div>'
        '<div class="tile"><b>РАЗБОРЫ</b><strong>0</strong><span>0</span></div>'
        '<div class="park"><b class="num">+1%</b></div>'
        '<div class="park park--hot"><b class="num">9%</b><span class="side"><span class="kick">январь'
    )
    launch_patched = patch_launcher_html(
        launch_sample,
        {'checkups': 163, 'signals': 360, 'revs': 35, 'tasks': 500},
        {'junToOct': 29},
        102,
        'ноябрь',
    )
    checks_extra += [
        ('163' in launch_patched and '360' in launch_patched and '+29%' in launch_patched
         and '102%' in launch_patched and 'ноябрь' in launch_patched,
         'дверь x.gderost: счётчики и плашки парков переписываются'),
    ]
    # связка после разбора: публикация только целиком
    fo = ("  reviewOutcome: { publish: false, clarity: null, usefulness: null, votes: 3, need: 6, "
          "from: '2026-08-14' },\n")
    fw = ("export const COUNTERS = {\n  items: [\n    { key: 'tasks', title: 'Задачи', forms: [], value: 1 },\n  ],\n}\n"
          "export const TELEMETRY = {\n  weekly: {\n    checkups: [\n    ],\n    reviews: [\n    ],\n  },\n}\n")
    wk = _week_rows([dt.date(2026, 8, 4), dt.date(2026, 8, 7), dt.date(2026, 9, 2)])
    fw2 = patch_weekly_text(fw, {'checkups': wk, 'reviews': wk[:1]}, {'value': 253})
    checks_weekly = [
        (wk[0]['week'] == '2026-W32' and wk[0]['n'] == 2 and wk[0]['month'] == 'aug', 'две даты одной недели → одна строка августа'),
        (wk[1]['week'] == '2026-W36' and wk[1]['month'] == 'sep', 'сентябрьская неделя названа сентябрём'),
        ("value: 253" in fw2 and "week: '2026-W32'" in fw2 and fw2.count('week:') == 3, 'weekly и задачи записаны в файл'),
        (checkup_header_date(' — 2026-11-16 · день 2026-10-28 · за среду 28.10') == dt.date(2026, 10, 28)
         and checkup_header_date(' — 2026-10-28 · автозабор за вторник 27.10') == dt.date(2026, 10, 28),
         'догон чекапа встаёт на закрытый день, старый заголовок — на свою дату'),
    ]
    fo2 = patch_outcome_text(fo, {'publish': True, 'clarity': 8.2, 'usefulness': 9.1, 'votes': 7,
                                  'need': 6, 'from': '2026-08-14'})
    fo3 = patch_outcome_text(fo2, {'publish': False, 'clarity': None, 'usefulness': None, 'votes': 4,
                                   'need': 6, 'from': '2026-08-14'})
    ow = _outcome_window([{'дата': '2026-08-01', 'ясность': [2], 'польза': [2], 'всего': 1, 'в_срок': 0}]
                         + [{'дата': f'2026-09-0{i}', 'ясность': [10, 8], 'польза': [9], 'всего': 2, 'в_срок': 1}
                            for i in range(1, 5)], 4, 6)
    checks_outcome = [
        ('publish: true, clarity: 8.2, usefulness: 9.1' in fo2 and 'onTime' not in fo2,
         'ясность и польза публикуются вместе, задачи в срок в файл не идут'),
        ('publish: false, clarity: null, usefulness: null' in fo3,
         'непубликуемая пара чисел в файл не несёт'),
        (ow['разборов'] == 4 and ow['ясность'] == 9.0 and ow['польза_оценок'] == 4
         and ow['публикуем'] and not ow['публикуем_пользу'],
         'окно — последние четыре встречи; польза без шести оценок не публикуется'),
    ]
    # стартовая сумма: синтетический месяц с carry до 18-го
    p2 = dict(p, y=['2026-08-18', 100000, 0], d=[[19, 5000, 0]])
    cal2 = calendar_from(p2, today)
    checks += [
        (cal2['marks'][:4] == ['c', 'c', 'f', ''], 'суммой · суммой · внесён · сегодня пусто'),
        (cal2['pct'] == round(100 * 105000 / 456765), 'процент со стартовой суммой'),
    ]
    # календарь Ранскеила из Контроля дня (D-1430): вторник 27.10, закрыто по понедельник 26-е
    dk = {'DATA': {'month': '2026-10'},
          'm': {'T': 1000000, 'realizedRev': 250000, 'lastFact': '2026-10-26',
                'days': [{'dd': i, 'full': i <= 26} for i in range(1, 32)]},
          'ранскеил': {'цель': 10, 'продано': 1}}
    ck = calendar_from_track(dk, dt.date(2026, 10, 27))
    checks += [
        ((ck['mo'], ck['left'], ck['pct'], ck['d1'], ck['nowi'], ck['chip'])
         == ('Октябрь', 4, 25, 26, 2, 'Ранскеил'), 'Ранскеил: октябрь, осталось 4, 25 %, неделя с 26-го, вторник'),
        (ck['marks'] == ['f', '', '', '', '', '', ''], 'понедельник внесён, сегодня и дальше пусто, 1 ноября вне месяца'),
        ('оплат 1 из 10' in ck['src'], 'провенанс календаря называет оплаты'),
    ]
    # телеметрия: чистый счёт на фикстуре
    reads = {('a', '2026-07-30'), ('a', '2026-08-02'), ('b', '2026-08-02'),
             ('a', '2026-08-03')}
    smap = {('a', '2026-08-02'): 6, ('b', '2026-08-02'): 8, ('a', '2026-08-03'): 5,
            ('a', '2026-07-30'): 7}
    cards = {('a', '2026-08-01'), ('a', '2026-08-02'), ('b', '2026-08-02'),
             ('a', '2026-08-03'), ('a', '2026-07-30'), ('a', '2026-08-04')}
    tl = telemetry_calc(reads, smap, cards, {'2026-08-04'})
    fx3 = ("export const TELEMETRY = {\n  readsRate: 0.78,\n  businesses: 3,\n"
           "  signalScores: [\n    { id: 'jul', label: 'Июль', values: [5.4] },\n  ],\n"
           "  reviewScores: [\n    { id: 'jul', label: 'Июль', values: [] },\n  ],\n}\n")
    fx4 = patch_telemetry_text(fx3, tl['readsRate'], 3, tl['signalScores'])
    checks += [
        # выпущено с первой отметки (30.07): 6 карточек минус ретро 04.08 = 5;
        # прочитаны 4 → 0.8
        (tl['readsRate'] == 0.8, 'доля прочтений: 4 из 5 (ретро вон)'),
        (tl['signalScores'][0]['values'] == [7] and tl['signalScores'][1]['values'] == [7.0, 5],
         'ряды оценок: июль [7] · август [средняя 7.0, 5]'),
        ('readsRate: 0.8' in fx4 and "values: [7], dates: ['2026-07-30']" in fx4, 'TELEMETRY переписана'),
        (patch_telemetry_text(fx4, tl['readsRate'], 3, tl['signalScores']) == fx4,
         'повторная правка того же ряда ничего не меняет (закрытие блока найдено верно)'),
        ('reviewScores: [\n    { id: \'jul\', label: \'Июль\', values: [] }' in fx4,
         'reviewScores не тронут'),
    ]
    checks += checks_outcome
    checks += checks_extra
    checks += checks_weekly
    bad = [name for ok, name in checks if not ok]
    for ok, name in checks:
        print(('✓' if ok else '✗'), name)
    sys.exit(1 if bad else 0)


# Копия счётчиков на Ультре (соседний проект ultra.runscale.ru, UL-13): та же
# пометка, что ставят руками по регламенту чисел Ультры. Папки нет — пропуск.
ULTRA_COPY = os.path.join(RUNSCALE, 'ultra.runscale.ru', 'app', '.vitepress', 'lp', 'ultra', 'data',
                          'runscaleCounters.js')
# Статическая копия страницы-ссылки Instagram (GitHub Pages → x.gderost.ru/launch).
LAUNCHER_HTML = os.path.join(RUNSCALE, 'runscale-launcher', 'launch', 'index.html')
COUNTER_FORMS = {
    'checkups': ('чекап', 'чекапа', 'чекапов'),
    'signals': ('сигнал', 'сигнала', 'сигналов'),
    'reviews': ('разбор', 'разбора', 'разборов'),
    'tasks': ('задача', 'задачи', 'задач'),
}


def counter_phrase(n, forms):
    return f'{n}\u00a0{plural_ru(n, *forms)}'


def launcher_lead_line(s):
    """Строка доказательства на x.gderost.ru — как TAIL.line на ultra.runscale.ru/launch."""
    c = counter_phrase(s['checkups'], COUNTER_FORMS['checkups'])
    g = counter_phrase(s['signals'], COUNTER_FORMS['signals'])
    r = counter_phrase(s['revs'], COUNTER_FORMS['reviews'])
    return f'{c}, {g},<br>{r} – и мы растём.'


def patch_launcher_html(text, s, market, forecast, month_label):
    """Числа в статическом HTML двери — из runscaleCounters.js и marketCase.js."""
    text = re.sub(r'<p class="lead">.*?</p>', f'<p class="lead">{launcher_lead_line(s)}</p>',
                  text, count=1, flags=re.S)
    chk = counter_phrase(s['checkups'], COUNTER_FORMS['checkups'])
    tasks = counter_phrase(s['tasks'], COUNTER_FORMS['tasks'])
    text = re.sub(
        r'(<div class="tile"><b>СИГНАЛЫ</b><strong>)\d+(</strong><span>)[^<]+(</span></div>)',
        rf'\g<1>{s["signals"]}\g<2>{chk}\g<3>', text, count=1)
    text = re.sub(
        r'(<div class="tile"><b>РАЗБОРЫ</b><strong>)\d+(</strong><span>)[^<]+(</span></div>)',
        rf'\g<1>{s["revs"]}\g<2>{tasks}\g<3>', text, count=1)
    shown = market.get('faceGrowth', market['junToOct'])
    text = re.sub(
        r'(<div class="park"><b class="num">)\+\d+%(</b>)',
        rf'\g<1>+{shown}%\g<2>', text, count=1)
    kick = market.get('plaqueFrom') or market.get('growthFrom')
    if kick:
        text = re.sub(
            r'(<div class="park"><b class="num">\+\d+%</b><span class="side"><span class="kick">)[^<]+',
            rf'\g<1>{kick}', text, count=1)
    if market.get('plaqueCaption'):
        text = re.sub(
            r'(<div class="park"><b class="num">\+\d+%</b><span class="side"><span class="kick">[^<]+</span><span class="chip">)[^<]+',
            rf'\g<1>{market["plaqueCaption"]}', text, count=1)
    if forecast is not None:
        text = re.sub(
            r'(<div class="park park--hot"><b class="num">)\d+%(</b><span class="side"><span class="kick">)[^<]+',
            rf'\g<1>{forecast}%\g<2>{month_label}', text, count=1)
        text = re.sub(
            r'(<div class="park park--hot">.*?<span class="chip">)[^<]+',
            r'\g<1>прогноз', text, count=1, flags=re.S)
    else:
        # Текущий месяц без одного процента прогноза: на двери закрытый месяц.
        text = re.sub(
            r'(<div class="park park--hot"><b class="num">)\d+%(</b><span class="side"><span class="kick">)[^<]+',
            rf'\g<1>{market["planOct"]}%\g<2>{market["faceLabel"]}', text, count=1)
        text = re.sub(
            r'(<div class="park park--hot">.*?<span class="chip">)[^<]+',
            rf'\g<1>{market["factLabel"]}', text, count=1, flags=re.S)
    return text


def copy_to_ultra():
    if not os.path.isdir(os.path.dirname(ULTRA_COPY)):
        print('⚠ Папки Ультры нет рядом — копия не обновлена:', ULTRA_COPY)
        return False
    src = open(COUNTERS_JS, encoding='utf-8').read()
    head = ('// ⚠ КОПИЯ из gderost (`app/src/data/runscaleCounters.js`) от '
            f"{dt.date.today().strftime('%d.%m.%Y')}. Источник правды — там; здесь файл "
            'не правится, а заменяется копией (UL-03).\n')
    old = open(ULTRA_COPY, encoding='utf-8').read() if os.path.isfile(ULTRA_COPY) else ''
    if old.split('\n', 1)[-1] == src:
        print('✓ копия на Ультре уже актуальна')
        return False
    with open(ULTRA_COPY, 'w', encoding='utf-8') as f:
        f.write(head + src)
    print('✓ копия на Ультре обновлена:', ULTRA_COPY)
    return True


# Та же копия на главной 0err.ru. Папки нет — пропуск.
ERR_COPY = os.path.join(WORK, '0err', 'app', 'src', 'data', 'runscaleCounters.js')


def copy_to_0err():
    if not os.path.isdir(os.path.dirname(ERR_COPY)):
        print('⚠ Папки 0err нет рядом — копия не обновлена:', ERR_COPY)
        return False
    src = open(COUNTERS_JS, encoding='utf-8').read()
    head = ('// ⚠ КОПИЯ из gderost (`app/src/data/runscaleCounters.js`) от '
            f"{dt.date.today().strftime('%d.%m.%Y')}. Источник правды — там; здесь файл "
            'не правится, а заменяется копией.\n')
    old = open(ERR_COPY, encoding='utf-8').read() if os.path.isfile(ERR_COPY) else ''
    if old.split('\n', 1)[-1] == src:
        print('✓ копия на 0err уже актуальна')
        return False
    with open(ERR_COPY, 'w', encoding='utf-8') as f:
        f.write(head + src)
    print('✓ копия на 0err обновлена:', ERR_COPY)
    return True


def copy_to_launcher(kontur_arg, asof):
    """Дверь x.gderost.ru — те же счётчики и плашки парков, что на ultra.runscale.ru/launch."""
    if not os.path.isfile(LAUNCHER_HTML):
        print('⚠ Папки runscale-launcher нет — дверь не обновлена:', LAUNCHER_HTML)
        return False
    if not isinstance(asof, dt.date):
        asof = dt.date.fromisoformat(str(asof)[:10])
    s = read_site_numbers(open(COUNTERS_JS, encoding='utf-8').read())
    market = read_market_case()
    forecast = read_forecast(find_kontur(kontur_arg), asof)
    month_label = MONTHS[asof.month - 1].lower()
    old = open(LAUNCHER_HTML, encoding='utf-8').read()
    new = patch_launcher_html(old, s, market, forecast, month_label)
    if new == old:
        print('✓ дверь x.gderost.ru уже актуальна')
        return False
    with open(LAUNCHER_HTML, 'w', encoding='utf-8') as f:
        f.write(new)
    print('✓ дверь x.gderost.ru обновлена:', LAUNCHER_HTML)
    return True


def refresh_site(kontur_arg):
    """Ежедневное обновление чисел сайта без кадра сторис (07.10.2026, UL-13 Ультры).

    До этого числа писала только сборка кадра, а она ждёт ссылку месяца от
    Михаила: с 09.09 по 07.10 кадр не собирали, и сайт месяц стоял на старых
    числах. Здесь — те же функции чтения и та же правка файла, без календаря.
    Срез — дата данных контура, а не сегодняшний день. Защиты те же: несвежий
    контур (старше 48 ч) и убывающий счётчик останавливают запуск."""
    kontur = find_kontur(kontur_arg)
    k = read_kontur(kontur, dt.date.today())
    if k['age_h'] > 48:
        sys.exit(f"✗ Контур несвежий: файлу {k['age_h']:.0f} ч (от {k['mtime']}). "
                 'Сперва утренний забор в контуре, потом числа.')
    cur = open(COUNTERS_JS, encoding='utf-8').read()
    for key, kk in (('checkups', 'checkups'), ('reviews', 'revs')):
        m = re.search(r"key: '" + key + r"'[^}]*value: (\d+)", cur)
        if m and k[kk] < int(m.group(1)):
            sys.exit(f"✗ Счётчик «{key}» уменьшился: было {m.group(1)}, стало {k[kk]}.")
    asof = dt.date.fromisoformat(str(k['asof'])[:10]) if k['asof'] else dt.date.today()
    tele = read_telemetry(kontur, k['cards'])
    tele['outcome'] = read_review_outcome(kontur)
    tele['weekly'] = read_weekly(kontur, k['review_dates'])
    tele['tasks'] = read_tasks(kontur)
    sync_counters(k, asof, tele)
    copy_to_ultra()
    copy_to_0err()
    copy_to_launcher(kontur_arg, asof)
    return k, tele, asof


def numbers(kontur_arg):
    """--числа: обновить единую телеметрию сайтов из контура, без кадра."""
    k, tele, asof = refresh_site(kontur_arg)
    print(f"  · чекапы {k['checkups']} · сигналы {k['signals']} · разборы {k['revs']} "
          f"(сеть {k['revs_park']}, Фокус {k['revs_focus']}) · "
          f"задачи {tele['tasks']['value']} (сеть {tele['tasks']['park']}, Фокус {tele['tasks']['focus']}) · "
          f"срез {asof}")


PUBLICATIONS = os.path.join(SOCIAL, 'instagram')


def story_draft(rel):
    """Папка публикации внутри мастерской. Новая версия пишется только в её драфт."""
    rel = str(rel or '').strip().replace('\\', '/').strip('/')
    parts = [p for p in rel.split('/') if p]
    if not parts or any(p in ('.', '..') for p in parts):
        raise RuntimeError('Папка сторис не названа.')
    root = os.path.realpath(PUBLICATIONS)
    dest = os.path.realpath(os.path.join(root, *parts, 'драфт'))
    if os.path.commonpath((root, dest)) != root or os.path.basename(dest) != 'драфт':
        raise RuntimeError('Папка сторис вне публикаций.')
    os.makedirs(dest, exist_ok=True)
    return dest


def story_stem(raw, default='gderost-stories'):
    """Начало имени файла. Пробелы становятся дефисом, путь и знаки имени выкидываются."""
    text = re.sub(r'\s+', '-', str(raw or '').strip())
    text = re.sub(r'[^\w\-]+', '', text, flags=re.UNICODE)
    text = text.strip('-_')[:80]
    return text or default


def _story_number(save):
    path = os.path.join(HERE, 'номер.txt')
    n = 0
    if os.path.isfile(path):
        try:
            n = int(open(path, encoding='utf-8').read().strip() or '0')
        except ValueError:
            n = 0
    n += 1
    if save:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(str(n))
    day = dt.datetime.now(SAMARA).strftime('%Y-%m-%d')
    return n, day


def story_filename(ext='mp4', stem='gderost-stories', save=True):
    """Имя ролика: начало_N-ГГГГ-ММ-ДД. Номер растёт только когда save."""
    n, day = _story_number(save)
    ext = str(ext or 'mp4').lstrip('.') or 'mp4'
    return f'{story_stem(stem)}_{n}-{day}.{ext}'


def next_story_name(ext='mp4', stem='gderost-stories'):
    """Следующее имя ролика. Номер растёт и не повторяется."""
    return story_filename(ext, stem, True)


DOWNLOADS = '/Users/mihailizumov/Downloads'
SCHEME_CACHE = os.path.join(HERE, 'фон-схема')
SCHEME_TTL = 24 * 3600
# Метка страницы титров. Номер растёт, когда меняется сборка титров.
TITRY_BUILD = 20
TITRY_BUILD_AT = '13.12.2026 19:33'

import threading
_build_lock = threading.Lock()
_build = {'идёт': False, 'стадия': '', 'процент': 0, 'шаги': [], 'ошибка': False}


def build_set(stage, pct, going=True):
    pct = max(0, min(100, int(pct)))
    with _build_lock:
        _build['идёт'] = going
        _build['стадия'] = stage
        _build['процент'] = pct
        for step in _build['шаги']:
            if step['стадия'] == stage:
                step['процент'] = pct
                return
        _build['шаги'].append({'стадия': stage, 'процент': pct})


def build_begin():
    with _build_lock:
        _build['идёт'] = True
        _build['стадия'] = 'Старт'
        _build['процент'] = 0
        _build['шаги'] = []
        _build['ошибка'] = False


def build_fail():
    with _build_lock:
        _build['идёт'] = False
        _build['ошибка'] = True


def build_get():
    with _build_lock:
        return dict(_build)


def story_page(name):
    """Страница ролика. Короткое имя — файл в корне станка. Путь — от social_media, внутри него."""
    raw = str(name or 'генератор.html').strip().replace('\\', '/')
    if raw.startswith('/'):
        raw = raw[1:]
    parts = [p for p in raw.split('/') if p]
    if not parts or any(p in ('.', '..') for p in parts):
        raise RuntimeError('Нет страницы сториз.')
    if len(parts) == 1 and os.path.isfile(os.path.join(HERE, 'страницы', parts[0])):
        rel = 'станок/страницы/' + parts[0]
    elif len(parts) == 1:
        rel = 'станок/' + parts[0]
    else:
        rel = '/'.join(parts)
    if not rel.endswith('.html'):
        raise RuntimeError('Нет страницы сториз.')
    full = os.path.realpath(os.path.join(SOCIAL, *rel.split('/')))
    root = os.path.realpath(SOCIAL)
    if os.path.commonpath((root, full)) != root or not os.path.isfile(full):
        raise RuntimeError('Нет страницы сториз.')
    return rel


def capture_cover(page_port, hue, out_path, page='генератор-вариант-2.html'):
    """PNG второго кадра: все цифры на месте (COVER_MS на странице)."""
    import shutil
    import signal
    import tempfile
    import time
    import urllib.request
    from urllib.parse import urlencode

    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    if not os.path.isfile(chrome):
        raise RuntimeError('Нет Google Chrome.')
    node = shutil.which('node')
    if not node:
        raise RuntimeError('Нет node.')
    page = story_page(page)
    dbg = None
    import socket
    for p in range(9224, 9232):
        s = socket.socket()
        try:
            s.bind(('127.0.0.1', p))
            dbg = p
            break
        except OSError:
            continue
        finally:
            s.close()
    if dbg is None:
        raise RuntimeError('Нет свободного порта для записи.')
    profile = tempfile.mkdtemp(prefix='storis-chrome-')
    today = dt.datetime.now(SAMARA).strftime('%Y-%m-%d')
    url = (f'http://127.0.0.1:{page_port}/{page}?'
           + urlencode({'запись': '1', 'цвет': hue, 'день': today}))
    proc = subprocess.Popen(
        [chrome, '--headless=new', f'--remote-debugging-port={dbg}',
         '--remote-debugging-address=127.0.0.1', '--remote-allow-origins=*',
         f'--user-data-dir={profile}',
         '--window-size=1080,1920', '--force-device-scale-factor=1',
         '--hide-scrollbars', '--disable-background-timer-throttling',
         '--no-first-run', '--disable-gpu', url],
        start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        deadline = time.time() + 20
        while time.time() < deadline:
            try:
                with urllib.request.urlopen(f'http://127.0.0.1:{dbg}/json/version', timeout=1) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.3)
        else:
            raise RuntimeError('Chrome не открыл порт записи.')
        cap = subprocess.run(
            [node, os.path.join(HERE, 'обложка.mjs'), str(dbg), out_path, page],
            capture_output=True, text=True, timeout=60,
        )
        if cap.returncode != 0 or not os.path.isfile(out_path) or os.path.getsize(out_path) < 1000:
            text = ((cap.stderr or '') + '\n' + (cap.stdout or '')).strip()
            said = next((ln.strip() for ln in text.splitlines() if ln.strip().startswith('ОШИБКА:')), '')
            if not said:
                lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
                said = lines[-1] if lines else 'Обложка не собралась.'
            raise RuntimeError(said.removeprefix('ОШИБКА: ').strip() or 'Обложка не собралась.')
    finally:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
        shutil.rmtree(profile, ignore_errors=True)


_caption_text = ''


def _titry_module():
    folder = os.path.join(HERE, 'звук')
    if folder not in sys.path:
        sys.path.insert(0, folder)
    from joe2_golosa import выбор
    return выбор


def _titry_catalog():
    return _titry_module().список()


def _titry_preview(sound):
    return _titry_module().проба(sound)


_VIDEO_EXT = {'.mp4', '.mov', '.m4v', '.webm', '.mkv', '.avi'}
# Кадры титров снимает запись.mjs: 30 в секунду. Финальный mp4 тот же шаг.
_REEL_FPS = '30'


def _ffmpeg_bin():
    import shutil
    found = shutil.which('ffmpeg') or '/opt/homebrew/bin/ffmpeg'
    if not os.path.isfile(found):
        raise RuntimeError('Нет ffmpeg.')
    return found


def _ffprobe_bin():
    import shutil
    found = shutil.which('ffprobe') or '/opt/homebrew/bin/ffprobe'
    if not os.path.isfile(found):
        raise RuntimeError('Нет ffprobe.')
    return found


def _form_body(content_type, raw):
    """JSON как раньше, либо форма с файлом фона. Возвращает поля и загруженный файл."""
    ctype = (content_type or '').split(';', 1)[0].strip().lower()
    if ctype == 'multipart/form-data':
        fields, upload = _parse_multipart(content_type, raw)
        if not str(fields.get('page') or '').strip():
            raise RuntimeError('Не разобрал форму.')
        return fields, upload
    if not raw.strip():
        return {}, None
    try:
        body = json.loads(raw.decode('utf-8'))
    except Exception:
        raise RuntimeError('Не разобрал запрос.')
    if not isinstance(body, dict):
        raise RuntimeError('Не разобрал запрос.')
    return body, None


def _parse_multipart(content_type, raw):
    match = re.search(r'boundary=(?:"([^"]+)"|([^;\s]+))', content_type or '')
    if not match:
        raise RuntimeError('Нет границы формы.')
    boundary = (match.group(1) or match.group(2)).encode('utf-8')
    fields = {}
    upload = None
    for chunk in raw.split(b'--' + boundary):
        if not chunk or chunk.startswith(b'--'):
            continue
        if chunk.startswith(b'\r\n'):
            chunk = chunk[2:]
        if chunk.endswith(b'\r\n'):
            chunk = chunk[:-2]
        head, sep, body = chunk.partition(b'\r\n\r\n')
        if not sep:
            continue
        header = head.decode('utf-8', 'replace')
        name_m = re.search(r'name="([^"]*)"', header)
        if not name_m:
            continue
        name = name_m.group(1)
        filename = _multipart_filename(header)
        if filename:
            if name == 'фон':
                upload = (filename, body)
        else:
            fields[name] = body.decode('utf-8', 'replace')
    return fields, upload


def _multipart_filename(header):
    from urllib.parse import unquote
    star = re.search(r"filename\*=(?:UTF-8|utf-8)''([^;\r\n]+)", header)
    if star:
        name = unquote(star.group(1).strip())
    else:
        plain = re.search(r'filename="([^"]*)"', header)
        name = plain.group(1) if plain else ''
    name = os.path.basename(name.replace('\\', '/')).strip()
    return name


def _check_bg_path(raw):
    path = os.path.realpath(os.path.expanduser(str(raw).strip()))
    if not os.path.isfile(path):
        raise RuntimeError('Нет файла фона.')
    if os.path.getsize(path) < 1:
        raise RuntimeError('Файл фона пустой.')
    ext = os.path.splitext(path)[1].lower()
    if ext not in _VIDEO_EXT:
        raise RuntimeError('Фон — это видеофайл.')
    return path


def _background_file(fields, upload):
    """Путь к фону. Второй флаг — файл временный, его надо удалить."""
    import tempfile
    if upload and upload[1]:
        ext = os.path.splitext(upload[0])[1].lower()
        if ext not in _VIDEO_EXT:
            ext = '.mp4'
        fd, path = tempfile.mkstemp(prefix='titry-bg-', suffix=ext)
        os.close(fd)
        with open(path, 'wb') as out:
            out.write(upload[1])
        if os.path.getsize(path) < 1:
            os.remove(path)
            raise RuntimeError('Файл фона пустой.')
        return path, True
    raw = fields.get('фон') if isinstance(fields, dict) else None
    if not isinstance(raw, str) or not raw.strip():
        return None, False
    return _check_bg_path(raw), False


def _scheme_data(raw):
    """JSON схемы Excalidraw. Строка или уже разобранный объект."""
    if isinstance(raw, str):
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            raise RuntimeError('Это не JSON схемы.')
    elif isinstance(raw, dict):
        data = raw
    else:
        raise RuntimeError('Нет схемы.')
    elements = data.get('elements') if isinstance(data, dict) else None
    if not isinstance(elements, list) or not elements:
        raise RuntimeError('В JSON нет элементов схемы.')
    return data


def _scheme_stem(raw):
    text = os.path.basename(str(raw or 'схема')).strip()
    text = re.sub(r'\.(excalidraw|json)$', '', text, flags=re.I)
    text = re.sub(r'[/\\:\0]', '', text).strip()
    return text or 'схема'


def _scheme_cache_dir():
    os.makedirs(SCHEME_CACHE, exist_ok=True)
    return SCHEME_CACHE


def _sweep_scheme_cache():
    """Удалить промежуточные mp4 схемы старше суток."""
    import time
    root = _scheme_cache_dir()
    now = time.time()
    for name in os.listdir(root):
        if name == '.gitignore':
            continue
        path = os.path.join(root, name)
        try:
            if os.path.isfile(path) and now - os.path.getmtime(path) > SCHEME_TTL:
                os.remove(path)
        except OSError:
            pass


def _scheme_progress(line, total):
    """Строка скрипта схемы → ход сборки. Возвращает новое число кадров."""
    if line == 'страница':
        build_set('Старт', 30)
    elif line == 'кадры':
        build_set('Кадры', 8)
    elif line.startswith('story '):
        try:
            total = int(line.split()[1]) * 30
        except (IndexError, ValueError):
            total = 0
        build_set('Кадры', 12)
    elif line.startswith('frame ') and total:
        try:
            n = int(line.split()[1])
        except (IndexError, ValueError):
            n = 0
        build_set('Кадры', min(88, 12 + int(70 * n / total)))
    elif line == 'сборка':
        build_set('Сборка', 92)
    elif line == 'готово' or (line.startswith('/') and line.endswith('.mp4')):
        build_set('Готово', 100)
    return total


def _run_scheme(scene_path, out_path, dark):
    """Собрать .excalidraw в вертикальный mp4. Ход пишет титр-ход."""
    import shutil
    import signal
    node = shutil.which('node')
    if not node:
        raise RuntimeError('Нет node.')
    script = os.path.join(os.path.dirname(SOCIAL), 'tools', 'схема-фон.mjs')
    if not os.path.isfile(script):
        raise RuntimeError('Нет скрипта схемы.')
    cmd = [node, script, scene_path, '--куда', out_path, '--фон', 'тёмный' if dark else 'белый']
    build_set('Старт', 5)
    proc = subprocess.Popen(
        cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1,
        start_new_session=True,
    )

    def stop_group(sig=signal.SIGTERM):
        try:
            os.killpg(proc.pid, sig)
        except OSError:
            try:
                proc.kill()
            except OSError:
                pass

    timer = threading.Timer(300, lambda: stop_group(signal.SIGKILL))
    timer.daemon = True
    timer.start()
    total = 0
    err = ''
    found = ''
    try:
        for raw in proc.stdout:
            line = raw.strip()
            if not line:
                continue
            total = _scheme_progress(line, total)
            if line.startswith('ОШИБКА'):
                err = line
                while err.startswith('ОШИБКА'):
                    nxt = err.split(':', 1)[-1].strip()
                    if not nxt or nxt == err:
                        break
                    err = nxt
            elif line.startswith('/'):
                found = line
        code = proc.wait()
    finally:
        timer.cancel()
        if proc.poll() is None:
            stop_group(signal.SIGTERM)
            try:
                proc.wait(timeout=2)
            except subprocess.TimeoutExpired:
                stop_group(signal.SIGKILL)
                proc.wait()
    if 'fetch failed' in err.lower():
        err = 'Chrome не открыл запись схемы.'
    if code != 0 or not found or not os.path.isfile(found):
        raise RuntimeError(err or 'Схема не собралась.')
    return found


def _render_scheme(data, stem, dark):
    """Записать схему во временный mp4 станка. В Загрузки этот файл не кладётся."""
    import tempfile
    _sweep_scheme_cache()
    name = _scheme_stem(stem)
    if dark and not name.endswith('-тёмный'):
        name += '-тёмный'
    out_path = os.path.join(_scheme_cache_dir(), name + '.mp4')
    fd, scene = tempfile.mkstemp(prefix='titry-scheme-', suffix='.excalidraw')
    os.close(fd)
    try:
        with open(scene, 'w', encoding='utf-8') as out:
            json.dump(data, out, ensure_ascii=False)
        return _run_scheme(scene, out_path, dark)
    finally:
        try:
            os.remove(scene)
        except OSError:
            pass


def _send_video(handler, path):
    """Отдать видео целиком или куском Range, чтобы предпросмотр мог перематывать."""
    size = os.path.getsize(path)
    ext = os.path.splitext(path)[1].lower()
    mime = 'video/quicktime' if ext == '.mov' else 'video/mp4'
    start, end = 0, size - 1
    status = 200
    header = handler.headers.get('Range') or ''
    match = re.match(r'bytes=(\d+)-(\d*)', header)
    if match:
        start = int(match.group(1))
        if match.group(2):
            end = int(match.group(2))
        end = min(end, size - 1)
        if start >= size or start > end:
            handler.send_response(416)
            handler.send_header('Content-Range', f'bytes */{size}')
            handler.end_headers()
            return
        status = 206
    length = end - start + 1
    handler.send_response(status)
    handler.send_header('Content-Type', mime)
    handler.send_header('Accept-Ranges', 'bytes')
    handler.send_header('Content-Length', str(length))
    if status == 206:
        handler.send_header('Content-Range', f'bytes {start}-{end}/{size}')
    handler.end_headers()
    with open(path, 'rb') as src:
        src.seek(start)
        left = length
        while left:
            chunk = src.read(min(256 * 1024, left))
            if not chunk:
                break
            try:
                handler.wfile.write(chunk)
            except (BrokenPipeError, ConnectionResetError):
                break
            left -= len(chunk)


def _media_seconds(path):
    probe = subprocess.run(
        [_ffprobe_bin(), '-v', 'error', '-show_entries', 'format=duration',
         '-of', 'csv=p=0', path],
        capture_output=True, text=True, timeout=30,
    )
    try:
        return float((probe.stdout or '').strip())
    except ValueError:
        return 0.0


def _has_audio(path):
    probe = subprocess.run(
        [_ffprobe_bin(), '-v', 'error', '-select_streams', 'a:0',
         '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', path],
        capture_output=True, text=True, timeout=30,
    )
    return probe.returncode == 0 and 'audio' in (probe.stdout or '')


def _copy_download(name, src):
    import shutil
    root = os.path.realpath(DOWNLOADS)
    os.makedirs(root, exist_ok=True)
    dest = os.path.realpath(os.path.join(root, os.path.basename(name)))
    if os.path.commonpath((root, dest)) != root:
        raise RuntimeError('Имя файла вне Загрузок.')
    shutil.copyfile(src, dest)
    return dest


def _mix_percent(raw, default):
    """Целый процент 0–100. Пустое и нечисло — запасное. Край прижимается."""
    if isinstance(raw, bool) or raw is None:
        return default
    text = str(raw).strip().replace(',', '.').rstrip('%').strip()
    if not text:
        return default
    try:
        n = int(round(float(text)))
    except (TypeError, ValueError, OverflowError):
        return default
    return max(0, min(100, n))


def _volume_token(percent):
    return f'{max(0, min(100, int(percent))) / 100:.2f}'


def _bg_fit(t_bg, t_titles):
    """Как подогнать фон к титрам без повтора кадра.

    Фон не короче титров — обрезка. Короче не больше чем вдвое — замедление.
    Ещё короче — доиграть и заморозить последний кадр.
    """
    if t_titles <= 0 or t_bg <= 0:
        raise RuntimeError('Не разобрал длительность фона или титров.')
    if t_bg >= t_titles:
        return 'trim', 1.0
    k = t_titles / t_bg
    if k <= 2.0:
        return 'slow', k
    return 'freeze', k


_BG_FRAME = (
    'scale=1080:1920:force_original_aspect_ratio=increase,'
    'crop=1080:1920,setsar=1'
)


def _shorts_argv(background, titles, out_path, bg_audio, fg_audio, t_titles, t_bg, bg_percent=10, fg_percent=100, still=False):
    # Длины уже сняты ffprobe. Повтор фона не используется: на кадре рисуются таблицы.
    mode, k = _bg_fit(t_bg, t_titles)
    dur = f'{t_titles:.3f}'
    bg = _volume_token(bg_percent)
    fg = _volume_token(fg_percent)
    if mode == 'slow':
        video = f'setpts={k:.6f}*PTS,{_BG_FRAME}'
    elif mode == 'freeze':
        video = (
            f'{_BG_FRAME},tpad=stop_mode=clone:stop_duration={(t_titles - t_bg):.3f}'
        )
    else:
        video = _BG_FRAME
    filters = (
        f'[0:v]{video}[bg];'
        '[bg][1:v]overlay=0:0:format=auto:shortest=1[v]'
    )
    if mode == 'slow':
        # atempo — обратная скорость. Край 0.5 совпадает с K = 2.
        bg_audio_chain = (
            f'aresample=48000,atempo={(1.0 / k):.6f},volume={bg},'
            f'atrim=end={dur},apad=whole_dur={dur}'
        )
    elif mode == 'freeze':
        # После конца дорожки тишина: последний кадр стоит без звука рисования.
        bg_audio_chain = f'aresample=48000,volume={bg},apad=whole_dur={dur}'
    else:
        bg_audio_chain = f'aresample=48000,volume={bg},atrim=end={dur}'
    audio_map = []
    if bg_audio and fg_audio:
        # amix по умолчанию делит громкость на число дорожек.
        # normalize=0 оставляет проценты как есть: фон и титры не делятся пополам.
        filters += (
            f';[0:a]{bg_audio_chain}[ba];'
            f'[1:a]aresample=48000,volume={fg}[ta];'
            '[ba][ta]amix=inputs=2:duration=shortest:dropout_transition=0:normalize=0[a]'
        )
        audio_map = ['-map', '[a]']
    elif fg_audio:
        filters += f';[1:a]aresample=48000,volume={fg}[a]'
        audio_map = ['-map', '[a]']
    elif bg_audio:
        filters += f';[0:a]{bg_audio_chain}[a]'
        audio_map = ['-map', '[a]']
    cmd = [_ffmpeg_bin(), '-nostdin', '-y']
    if still:
        cmd += ['-loop', '1', '-framerate', _REEL_FPS]
    cmd += [
        '-t', dur, '-i', background,
        '-i', titles,
        '-filter_complex', filters,
        '-map', '[v]', *audio_map,
        '-t', dur,
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
        '-pix_fmt', 'yuv420p', '-r', _REEL_FPS,
        '-crf', '17', '-maxrate', '15M', '-bufsize', '30M',
    ]
    if audio_map:
        cmd += ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000']
    cmd += ['-movflags', '+faststart', out_path]
    return cmd


def _is_still(path):
    return os.path.splitext(path)[1].lower() in {'.png', '.jpg', '.jpeg', '.webp'}


def _canvas_png(ink):
    """Холст с точками. Белые титры — тёмный, чёрные — светлый."""
    name = 'фон-светлый.png' if ink == 'black' else 'фон-тёмный.png'
    path = os.path.join(HERE, 'страницы', name)
    if not os.path.isfile(path):
        raise RuntimeError('Нет холста ' + name)
    return path


def compose_shorts(background, titles, out_path, bg_percent=10, fg_percent=100):
    """Вертикальный mp4: фон на весь кадр, титры сверху, длина по титрам.

    Кадры титров — 30 в секунду. Громкость фона и титров — проценты 0–100.
    Пока страница не прислала другие, фон 10, титры 100.
    Фон не зацикливается: длинный обрезается, короткий до двух раз замедляется,
    ещё короче доигрывает и замирает на последнем кадре.
    Неподвижная картинка холста стоит всю длину титров.
    """
    t_titles = _media_seconds(titles)
    still = _is_still(background)
    t_bg = t_titles if still else _media_seconds(background)
    cmd = _shorts_argv(
        background, titles, out_path,
        False if still else _has_audio(background), _has_audio(titles),
        t_titles, t_bg,
        bg_percent, fg_percent,
        still=still,
    )
    enc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    if enc.returncode != 0 or not os.path.isfile(out_path) or os.path.getsize(out_path) < 10000:
        tail = (enc.stderr or '').strip().splitlines()
        raise RuntimeError(tail[-1] if tail else 'ffmpeg не собрал ролик с фоном.')


def encode_story(page_port, hue, out_path, page='генератор.html', caption=None, sound=None, mark_file=True, ink=None):
    """Ролик кнопки — тот же путь, что ручная запись.

    Headless Chrome открывает страницу с ?запись=1, запись.mjs ставит
    часы анимации и снимает кадры (30 в секунду, длина — STORIS_MS на странице), ffmpeg собирает
    H.264. Браузерный MediaRecorder сюда не входит: он отдавал пустой файл.
    Контракт страницы — ДВИЖОК.md.
    """
    import shutil
    import signal
    import tempfile
    import time
    import urllib.request
    from urllib.parse import urlencode

    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    if not os.path.isfile(chrome):
        raise RuntimeError('Нет Google Chrome.')
    node = shutil.which('node')
    if not node:
        raise RuntimeError('Нет node.')
    ffmpeg = shutil.which('ffmpeg') or '/opt/homebrew/bin/ffmpeg'
    if not (os.path.isfile(ffmpeg) or shutil.which('ffmpeg')):
        raise RuntimeError('Нет ffmpeg.')
    page = story_page(page)
    try:
        page_html = open(os.path.join(SOCIAL, page), encoding='utf-8').read()
    except OSError:
        page_html = ''
    alpha = 'window.STORIS_ALPHA' in page_html

    dbg = None
    import socket
    for p in range(9224, 9232):
        s = socket.socket()
        try:
            s.bind(('127.0.0.1', p))
            dbg = p
            break
        except OSError:
            continue
        finally:
            s.close()
    if dbg is None:
        raise RuntimeError('Нет свободного порта для записи.')

    frames = tempfile.mkdtemp(prefix='storis-frames-')
    profile = tempfile.mkdtemp(prefix='storis-chrome-')
    today = dt.datetime.now(SAMARA).strftime('%Y-%m-%d')
    global _caption_text
    query = {'запись': '1', 'цвет': hue, 'день': today}
    if caption is not None:
        _caption_text = str(caption)
        query['текст'] = '1'
    if isinstance(sound, str) and re.fullmatch(r'[a-z0-9-]{1,40}', sound):
        query['sound'] = sound
    if ink in ('white', 'black'):
        query['ink'] = ink
    url = f'http://127.0.0.1:{page_port}/{page}?' + urlencode(query)
    chrome_cmd = [chrome, '--headless=new', f'--remote-debugging-port={dbg}',
                  '--remote-debugging-address=127.0.0.1', '--remote-allow-origins=*',
                  f'--user-data-dir={profile}',
                  '--window-size=1080,1920', '--force-device-scale-factor=1',
                  '--hide-scrollbars', '--disable-background-timer-throttling',
                  '--no-first-run', '--disable-gpu', url]
    build_set('Старт', 5)
    proc = subprocess.Popen(
        chrome_cmd,
        start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        deadline = time.time() + 20
        while time.time() < deadline:
            try:
                with urllib.request.urlopen(f'http://127.0.0.1:{dbg}/json/version', timeout=1) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.3)
        else:
            raise RuntimeError('Chrome не открыл порт записи.')
        build_set('Кадры', 8)
        cap = subprocess.Popen(
            [node, os.path.join(HERE, 'запись.mjs'), str(dbg), frames, page],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1,
        )
        err_box = []

        def drain_err():
            err_box.append(cap.stderr.read() or '')

        err_thread = threading.Thread(target=drain_err, daemon=True)
        err_thread.start()
        out_lines = []
        frame_total = 0
        limit = 1200 if alpha else 420
        timer = threading.Timer(limit, cap.kill)
        timer.daemon = True
        timer.start()
        try:
            for raw in cap.stdout:
                out_lines.append(raw)
                line = raw.strip()
                told = re.match(r'story (\d+)$', line)
                if told:
                    frame_total = int(told.group(1)) * 30
                shot = re.match(r'frame (\d+)$', line)
                if shot and frame_total:
                    done = min(int(shot.group(1)), frame_total)
                    build_set('Кадры', 8 + int(70 * done / frame_total))
        finally:
            timer.cancel()
        cap.wait()
        err_thread.join(timeout=5)
        rec_stdout = ''.join(out_lines)
        rec_stderr = err_box[0] if err_box else ''
        story = re.search(r'(?m)^story (\d+)\s*$', rec_stdout)
        nframes = int(story.group(1)) * 30 if story else 480
        if cap.returncode != 0:
            text = (rec_stderr + '\n' + rec_stdout).strip()
            try:
                open('/tmp/storis-video-error.txt', 'w', encoding='utf-8').write(text)
            except OSError:
                pass
            said = next((ln.strip() for ln in text.splitlines() if ln.strip().startswith('ОШИБКА:')), '')
            if not said:
                lines = [ln.strip() for ln in text.splitlines()
                         if ln.strip() and not ln.startswith('Node.js ') and not ln.strip().startswith('at ')]
                said = lines[-1] if lines else 'Запись кадров остановилась.'
            raise RuntimeError(said.removeprefix('ОШИБКА: ').strip() or 'Запись кадров остановилась.')
        build_set('Звук', 82)
        wav = None
        events = os.path.join(frames, 'events.json')
        if os.path.isfile(events):
            wav = os.path.join(frames, 'sound.wav')
            snd = subprocess.run(
                [sys.executable, os.path.join(HERE, 'звук', 'события.py'), wav, events],
                capture_output=True, text=True, timeout=60,
            )
            if snd.returncode != 0 or not os.path.isfile(wav):
                tail = ((snd.stderr or '') + '\n' + (snd.stdout or '')).strip().splitlines()
                raise RuntimeError(tail[-1] if tail else 'Звук рилса не собрался.')
        elif 'window.STORIS_SOUND' in page_html:
            wav = os.path.join(frames, 'sound.wav')
            snd = subprocess.run(
                [sys.executable, os.path.join(HERE, 'звук', 'звук.py'), wav, page],
                capture_output=True, text=True, timeout=60,
            )
            if snd.returncode != 0 or not os.path.isfile(wav):
                tail = ((snd.stderr or '') + '\n' + (snd.stdout or '')).strip().splitlines()
                raise RuntimeError(tail[-1] if tail else 'Звук рилса не собрался.')
        build_set('Сборка', 92)
        if alpha:
            cmd = [ffmpeg, '-y', '-framerate', '30', '-start_number', '0',
                   '-i', os.path.join(frames, 'f%04d.png')]
            if wav:
                cmd += ['-i', wav]
            cmd += ['-frames:v', str(nframes),
                    '-c:v', 'prores_ks', '-profile:v', '4444',
                    '-pix_fmt', 'yuva444p10le', '-alpha_bits', '16',
                    '-vendor', 'apl0']
            if wav:
                cmd += ['-c:a', 'pcm_s16le']
            cmd += [out_path]
        else:
            cmd = [ffmpeg, '-y', '-framerate', '30', '-start_number', '0',
                   '-i', os.path.join(frames, 'f%04d.jpg')]
            if wav:
                cmd += ['-i', wav]
            # JPEG кадры — полный диапазон. Без перевода ffmpeg метит ролик yuvj420p,
            # и плеер показывает его темнее и с полосами.
            cmd += ['-frames:v', str(nframes),
                    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
                    '-color_range', 'tv', '-colorspace', 'bt709',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709']
            if wav:
                cmd += ['-c:a', 'aac', '-b:a', '192k', '-shortest']
            cmd += ['-movflags', '+faststart', out_path]
        enc = subprocess.run(cmd, capture_output=True, text=True, timeout=600 if alpha else 180)
        if enc.returncode != 0 or not os.path.isfile(out_path) or os.path.getsize(out_path) < 10000:
            tail = (enc.stderr or '').strip().splitlines()
            raise RuntimeError(tail[-1] if tail else 'ffmpeg не собрал ролик.')
        if mark_file:
            build_set('Файл', 97)
    finally:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
        shutil.rmtree(frames, ignore_errors=True)
        shutil.rmtree(profile, ignore_errors=True)


def serve(port=8792):
    """Локальный генератор: страница, метрики и ролик.

    Слушает только 127.0.0.1. POST /обновить — та же сборка, что «сделай сториз».
    POST /видео — кадры Chrome и ffmpeg, как ручная запись ролика.
    """
    _sweep_scheme_cache()
    import http.server
    import threading
    from urllib.parse import quote, unquote, urlparse

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=SOCIAL, **k)

        def do_GET(self):
            parsed = urlparse(self.path)
            name = unquote(parsed.path).lstrip('/')
            if name == 'титр-сборка':
                payload = json.dumps({
                    'сборка': TITRY_BUILD,
                    'время': TITRY_BUILD_AT,
                }, ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
            if name == 'титр-ход':
                payload = json.dumps(build_get(), ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
            if name == 'титр-имя':
                from urllib.parse import parse_qs
                stem = (parse_qs(parsed.query).get('name') or [''])[0]
                payload = json.dumps({
                    'файл': story_filename('mp4', stem or 'титры', False),
                    'папка': DOWNLOADS,
                }, ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
            if name == 'титр-звуки':
                payload = json.dumps(_titry_catalog(), ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
            if name == 'титр-проба':
                from urllib.parse import parse_qs
                sound = (parse_qs(parsed.query).get('sound') or [''])[0]
                try:
                    data = _titry_preview(sound)
                except KeyError:
                    self.send_error(404)
                    return
                self.send_response(200)
                self.send_header('Content-Type', 'audio/wav')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            if name == 'титр-палитра':
                palette = os.path.join(HERE, 'reels-palette.json')
                if not os.path.isfile(palette):
                    self.send_error(404)
                    return
                subprocess.Popen(['open', '-R', palette], start_new_session=True)
                self.send_response(204)
                self.end_headers()
                return
            if name == 'титр-фон':
                from urllib.parse import parse_qs
                raw = (parse_qs(parsed.query).get('path') or [''])[0]
                try:
                    video = _check_bg_path(raw)
                except RuntimeError as e:
                    msg = str(e).encode()
                    self.send_response(404)
                    self.send_header('Content-Type', 'text/plain; charset=utf-8')
                    self.send_header('Content-Length', str(len(msg)))
                    self.end_headers()
                    self.wfile.write(msg)
                    return
                try:
                    _send_video(self, video)
                except (BrokenPipeError, ConnectionResetError):
                    return
                return
            if name == 'титр-текст':
                data = _caption_text.encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            if name and '/' not in name and name.endswith('.html'):
                if os.path.isfile(os.path.join(HERE, 'страницы', name)):
                    target = 'страницы/' + name
                elif os.path.isfile(os.path.join(HERE, name)):
                    target = name
                else:
                    target = ''
                if not target:
                    return super().do_GET()
                loc = quote('/станок/' + target, safe='/')
                if parsed.query:
                    loc += '?' + parsed.query
                self.send_response(302)
                self.send_header('Location', loc)
                self.end_headers()
                return
            super().do_GET()

        def end_headers(self):
            # file:// шлёт Origin: null. Звёздочка такой запрос не пропускает,
            # и Chrome ещё требует разрешение на петлю 127.0.0.1.
            origin = self.headers.get('Origin')
            self.send_header('Access-Control-Allow-Origin', origin if origin else '*')
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Private-Network', 'true')
            self.send_header('Access-Control-Expose-Headers', 'X-Story-Name, X-Story-Path, X-Story-Layer')
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()

        def do_OPTIONS(self):
            self.send_response(204)
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers',
                             self.headers.get('Access-Control-Request-Headers') or 'Content-Type')
            self.send_header('Access-Control-Max-Age', '600')
            self.end_headers()

        def do_POST(self):
            path = unquote(urlparse(self.path).path)
            if path == '/титр-схема':
                self._scheme()
                return
            if path == '/видео':
                self._video()
                return
            if path != '/обновить':
                self.send_error(404)
                return
            try:
                proc = subprocess.run(
                    [sys.executable, os.path.join(HERE, 'сборка.py')],
                    cwd=HERE, capture_output=True, text=True, timeout=180,
                )
                out = (proc.stdout or '') + (proc.stderr or '')
                ok = proc.returncode == 0
            except subprocess.TimeoutExpired:
                out = 'Сборка не уложилась в 3 минуты.'
                ok = False
            body = json.dumps({'ok': ok, 'out': out}, ensure_ascii=False).encode()
            self.send_response(200 if ok else 422)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _scheme(self):
            if not _video_lock.acquire(blocking=False):
                msg = 'Видео уже собирается.'.encode()
                self.send_response(409)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Content-Length', str(len(msg)))
                self.end_headers()
                self.wfile.write(msg)
                return
            build_begin()
            try:
                n = int(self.headers.get('Content-Length') or 0)
                raw = self.rfile.read(n) if n else b''
                body, _upload = _form_body(self.headers.get('Content-Type') or '', raw)
                data = _scheme_data(body.get('схема'))
                ink = body.get('чернила')
                dark = ink != 'black'
                stem = body.get('имя') if isinstance(body.get('имя'), str) else 'схема'
                found = _render_scheme(data, stem, dark)
                build_set('Готово', 100, False)
                payload = json.dumps({
                    'путь': found,
                    'файл': os.path.basename(found),
                }, ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
            except Exception as e:
                build_fail()
                msg = str(e).encode()
                self.send_response(422)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Content-Length', str(len(msg)))
                self.end_headers()
                self.wfile.write(msg)
            finally:
                _video_lock.release()

        def _video(self):
            if not _video_lock.acquire(blocking=False):
                msg = 'Видео уже собирается.'.encode()
                self.send_response(409)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Content-Length', str(len(msg)))
                self.end_headers()
                self.wfile.write(msg)
                return
            build_begin()
            bg_path = None
            bg_owned = False
            try:
                n = int(self.headers.get('Content-Length') or 0)
                raw = self.rfile.read(n) if n else b''
                body, upload = _form_body(self.headers.get('Content-Type') or '', raw)
                try:
                    hue = str(body.get('hue') or '')
                except Exception:
                    hue = ''
                page = body.get('page') or 'генератор.html'
                if not isinstance(page, str):
                    page = 'генератор.html'
                hue = hue.strip().lstrip('#').upper()
                if not re.fullmatch(r'[0-9A-F]{6}', hue):
                    hue = 'FF0080'
                rel = story_page(page)
                titles = os.path.basename(rel) == 'титры.html'
                if titles:
                    bg_path, bg_owned = _background_file(body, upload)
                    scheme = body.get('схема')
                    if not bg_path and scheme:
                        ink_now = body.get('чернила')
                        bg_path = _render_scheme(
                            _scheme_data(scheme),
                            body.get('имяСхемы') if isinstance(body.get('имяСхемы'), str) else 'схема',
                            ink_now != 'black',
                        )
                    if not bg_path:
                        bg_path = _canvas_png(body.get('чернила'))
                try:
                    page_html = open(os.path.join(SOCIAL, rel), encoding='utf-8').read()
                except OSError:
                    page_html = ''
                ext = 'mov' if 'window.STORIS_ALPHA' in page_html else 'mp4'
                import tempfile
                fd, path = tempfile.mkstemp(prefix='storis-', suffix='.' + ext)
                os.close(fd)
                mp4_path = None
                served_path = None
                layer_path = None
                name = None
                try:
                    sound = body.get('звук')
                    if not isinstance(sound, str):
                        sound = None
                    caption = body.get('текст') if isinstance(body.get('текст'), str) else None
                    ink = body.get('чернила')
                    if ink not in ('white', 'black'):
                        ink = None
                    encode_story(port, hue, path, page, caption, sound, mark_file=not bg_path, ink=ink)
                    if titles and bg_path:
                        fd2, mp4_path = tempfile.mkstemp(prefix='storis-', suffix='.mp4')
                        os.close(fd2)
                        build_set('Сборка', 94)
                        compose_shorts(
                            bg_path, path, mp4_path,
                            _mix_percent(body.get('громкость фона'), 10),
                            _mix_percent(body.get('громкость титров'), 100),
                        )
                        stem = body.get('имя') if isinstance(body.get('имя'), str) else ''
                        name = next_story_name('mp4', stem or 'титры')
                        served_path = _copy_download(name, mp4_path)
                        data = open(served_path, 'rb').read()
                        ext = 'mp4'
                    else:
                        data = open(path, 'rb').read()
                finally:
                    for item in (path, mp4_path):
                        if not item:
                            continue
                        try:
                            os.remove(item)
                        except OSError:
                            pass
                if name is None:
                    if titles:
                        name = next_story_name(ext, body.get('имя') or 'титры')
                        root = os.path.realpath(DOWNLOADS)
                        os.makedirs(root, exist_ok=True)
                        dest = os.path.realpath(os.path.join(root, os.path.basename(name)))
                        if os.path.commonpath((root, dest)) != root:
                            raise RuntimeError('Имя файла вне Загрузок.')
                        with open(dest, 'wb') as out:
                            out.write(data)
                        served_path = dest
                    else:
                        name = next_story_name(ext)
                        folder = body.get('папка') or ''
                        if str(folder).strip():
                            with open(os.path.join(story_draft(folder), name), 'wb') as out:
                                out.write(data)
                build_set('Файл', 100, False)
                self.send_response(200)
                self.send_header('Content-Type', 'video/quicktime' if ext == 'mov' else 'video/mp4')
                self.send_header('Content-Length', str(len(data)))
                self.send_header('Content-Disposition', "attachment; filename*=UTF-8''" + quote(name))
                self.send_header('X-Story-Name', quote(name))
                if served_path:
                    self.send_header('X-Story-Path', quote(served_path))
                if layer_path:
                    self.send_header('X-Story-Layer', quote(layer_path))
                self.end_headers()
                self.wfile.write(data)
            except Exception as e:
                build_fail()
                msg = str(e).encode()
                self.send_response(422)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Content-Length', str(len(msg)))
                self.end_headers()
                self.wfile.write(msg)
            finally:
                if bg_owned and bg_path:
                    try:
                        os.remove(bg_path)
                    except OSError:
                        pass
                _video_lock.release()

    _video_lock = threading.Lock()
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), H)
    print(f'Генератор: http://127.0.0.1:{port}/генератор.html')
    print('Кнопка «Обновить метрики» собирает телеметрию парков в данные.js.')
    httpd.serve_forever()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('ссылка', nargs='?', help='необязательно: месяц другого бизнеса из Трека (#m=…); '
                    'без неё календарь — Контроль дня Ранскеила (D-1430)')
    ap.add_argument('--контур', help='путь к boom-cmd-data')
    ap.add_argument('--сегодня', help='ГГГГ-ММ-ДД (для воспроизводимости)')
    ap.add_argument('--тест', action='store_true')
    ap.add_argument('--числа', action='store_true', help='только числа сайта, без кадра и ссылки')
    ap.add_argument('--закрыть', nargs='?', const='', metavar='ДАТА',
                    help='отметить последний кадр опубликованным')
    ap.add_argument('--сервер', action='store_true',
                    help='открыть генератор: кнопка «Обновить метрики» собирает телеметрию')
    ap.add_argument('--проверка', action='store_true',
                    help='сверить кадр, сайт и контур, не обновляя счётчики')
    a = ap.parse_args()
    if a.проверка:
        run_audit(a.контур)
        sys.exit(0)
    if a.сервер:
        serve()
        sys.exit(0)
    if a.тест:
        run_test()
    if a.числа:
        numbers(a.контур)
        sys.exit(0)
    if a.закрыть is not None:
        log_close(a.закрыть or dt.date.today().isoformat())
        sys.exit(0)
    today = dt.date.fromisoformat(a.сегодня) if a.сегодня else dt.date.today()
    build(a.ссылка, a.контур, today)
