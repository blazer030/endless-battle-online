#!/usr/bin/env python3
"""檢查九宮格（border-image 帶 fill）有沒有墊底色。沒墊的話，非整數縮放時九塊之間的細縫會透出背景，看起來就是切線。
用法：check_nine_slice.py 檔案…（.css、.html）。有問題時逐條印出並以 1 結束。
同一個選擇器在檔案裡任何一處寫了不透明的 background-color（或帶顏色的 background）就算有墊。
墊在別的元素上、或確定不需要時，在那條規則裡寫註解：/* 九宮格已查：原因 */
"""
import re, sys

COLOR = re.compile(r'#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|var\(--|\b(?:white|black)\b', re.I)
CLEAR = re.compile(r'\btransparent\b|\bnone\b|#[0-9a-f]{6}00\b|#[0-9a-f]{3}0\b|\b(?:rgb|hsl)a?\((?:(?:[^,)]*,){3}|[^)]*/)\s*(?:0(?:\.0+)?|\.0+)%?\s*\)', re.I)


def split_declarations(body):
    out, depth, start = [], 0, 0
    for i, ch in enumerate(body):
        depth += (ch == '(') - (ch == ')')
        if ch == ';' and depth <= 0:
            out.append(body[start:i]); start = i + 1
    out.append(body[start:])
    return [tuple(p.strip() for p in d.split(':', 1)) for d in out if ':' in d]


def rules(text):
    # 只取最內層的 { }，@media 等外層自然略過
    start = opened = None
    last = 0
    for m in re.finditer(r'[{};]', text):
        if m[0] == '{':
            start, opened, last = last, m.start(), m.end()
        elif m[0] == '}':
            if opened is not None:
                yield opened + 1, re.sub(r'/\*.*?\*/', '', text[start:opened], flags=re.S).strip(), text[opened + 1:m.start()]
            opened, last = None, m.end()
        elif opened is None:
            last = m.end()


def has_underlay(declarations):
    for name, value in declarations:
        if name in ('background-color', 'background'):
            plain = re.sub(r'url\([^)]*\)|[\w-]*gradient\(.*\)', '', value, flags=re.S)
            if COLOR.search(plain) and not CLEAR.search(plain):
                return True
    return False


def check(path):
    text = open(path, encoding='utf-8').read()
    if path.endswith(('.html', '.htm')):
        # 只留 <style> 內容，其餘換成等長空白，行號才對得上
        keep = [m.span(1) for m in re.finditer(r'<style[^>]*>(.*?)</style>', text, re.S)]
        text = _mask(text, keep)
    found, covered = [], set()
    for at, selector, body in rules(text):
        clean = re.sub(r'/\*.*?\*/', '', body, flags=re.S)
        declarations = split_declarations(clean)
        names = [s.strip() for s in selector.split(',')]
        if has_underlay(declarations):
            covered.update(names)
        sliced = any(n in ('border-image', 'border-image-slice') and re.search(r'\bfill\b', v) for n, v in declarations)
        if sliced and '九宮格已查' not in body:
            found.append((text.count('\n', 0, at) + 1, names))
    return [(line, name) for line, names in found for name in names if name not in covered]


def _mask(text, keep):
    out, last = [], 0
    for a, b in keep:
        out += [re.sub(r'[^\n]', ' ', text[last:a]), text[a:b]]; last = b
    return ''.join(out) + re.sub(r'[^\n]', ' ', text[last:])


if __name__ == '__main__':
    bad = [(p, line, name) for p in sys.argv[1:] for line, name in check(p)]
    for p, line, name in bad:
        print(f'{p}:{line}  {name}')
    sys.exit(1 if bad else 0)
