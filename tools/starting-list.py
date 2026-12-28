#!/usr/bin/env python3
"""The starting list of an Inventory: every text, every named part with its settings, and every class of an AS2 Original,
one per line. Each line goes on the Inventory or is struck out with a reason (docs/inventory/README.md).

    python3 tools/starting-list.py originals/classaction/animations/lunarcycles/moonphases.swf"""
import os, re, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
def tool(name, *args): return subprocess.run([sys.executable, os.path.join(here, name), *args], capture_output=True, text=True, check=True).stdout

def starting_list(swf):
    out = []
    # texts: the ones that are drawn, then the ones a text box starts with
    for line in tool('swf-inspect.py', 'statictext', swf).splitlines():
        m = re.search(r" w=[\d.]+ (['\"])(.*)\1$", line)
        if m and m[2].strip(): out.append('text: ' + m[2])
    for line in tool('swf-inspect.py', 'text', swf).splitlines():
        m = re.search(r"var='(.*?)'.* text=(['\"])(.*)\2$", line)
        if m and (m[1] or re.sub('<[^>]*>', '', m[3]).strip()): out.append('text box: %s, starts with “%s”' % (m[1] or 'no name', re.sub('<[^>]*>', '', m[3]).strip()))
    # code: what each part is set to, and each class with its functions
    code, settings, classes, flash = tool('swf-actions.py', swf), {}, {}, set()      # flash: the insides of Flash's own buttons and lists
    for block in re.split(r'^//==== ', code, flags=re.M)[1:]:
        head, body = block.split('\n', 1)
        if 'registerSkinElement(' in body or 'deadPreview' in body: flash.add(head.split(' ')[0].split('/')[-1])
        where = re.match(r'(\S+)/(\w+)\[depth \d+\]/onClipEvent\(initialize\)', head)
        if where:
            settings[(where[1].split('/')[-1], where[2])] = ', '.join('%s = %s' % kv for kv in re.findall(r'^(\w+) = (.*);$', body, flags=re.M) if kv[1] != "''")
            continue
        owner, found = None, []
        for line in body.splitlines():
            named = re.match(r'function (\w+)\(', line)
            if named and re.search('Class$', named[1]): owner = named[1]; classes.setdefault(owner, [])
            elif named: found.append(named[1])
            m = re.match(r'(?:_global\.)?([\w.]+?)(?:\.prototype)?\.?(\w*) = FUNC;$', line)
            if m:
                if line.startswith('_global.'): owner = m[1] + m[2]; classes.setdefault(owner, []); continue
                full = line.split(' = ')[0]; name = full.split('.')[-1]; of = full.split('.')[0] if '.prototype.' in full else owner
                if of: classes.setdefault(of, []).append(name)
                else: found.append(full.replace('this.', ''))
        if found: classes.setdefault('the timeline of ' + head.split(' ')[0].split('/')[-1], []).extend(found)
    # every part that has a name
    seen, skins = set(), 0
    for line in tool('swf-inspect.py', 'place', swf, 'all').splitlines():
        m = re.match(r'(\S+) depth=\d+ id=\S+ name=(\w+) ', line)
        if not m or m[2] == 'None': continue
        key = (m[1].split('/')[-1], m[2])
        if key in seen: continue
        seen.add(key)
        if key[0] in flash or re.fullmatch('labelField|frb_\\w+|(up|over|down|disabled)_mc', m[2]): skins += 1; continue
        out.append('part: %s in %s' % (m[2], key[0]) + (' (%s)' % settings[key] if settings.get(key) else ''))
    if skins: out.append('part: %d pieces of the buttons and lists that come with Flash' % skins)
    for name, functions in classes.items():
        out.append('code: %s (%s)' % (name, ', '.join(dict.fromkeys(functions)) if len(functions) < 40 and not name.startswith('F') else '%d functions' % len(functions)))
    return out

if __name__ == '__main__': print('\n'.join(starting_list(sys.argv[1])))
