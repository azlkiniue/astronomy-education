#!/usr/bin/env python3
"""The starting list of an Inventory: every text, every named part with its settings, and every class of an Original with
its functions, one per line. Each line goes on the Inventory or is struck out with a reason (docs/inventory/README.md).
It reads both kinds of code: ActionScript 2, through swf-actions.py, and ActionScript 3, through swf-abc.py.

    python3 tools/starting-list.py originals/classaction/animations/lunarcycles/moonphases.swf"""
import importlib.util, os, re, struct, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
def tool(name, *args): return subprocess.run([sys.executable, os.path.join(here, name), *args], capture_output=True, text=True, check=True).stdout

# Flash's own, in ActionScript 3: its packages, and the drawings its buttons and lists are made of
FLASH3 = re.compile(r'fl\.|(?!NAAP)[A-Za-z]+_\w*([Ss]kin|[Ii]con|cursor)$|focusRectSkin$')

def as3(swf):
    """What an Original in ActionScript 3 is made of: the settings of its parts, by timeline and name, and its lines of code."""
    spec = importlib.util.spec_from_file_location('swf_abc', os.path.join(here, 'swf-abc.py')); sys.dont_write_bytecode = True
    tool = importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
    body, timeline, settings, own, flash, faces, bare = tool.swf_body(swf), {}, {}, [], 0, [], []
    for code, data in tool.iter_tags(body):
        if code != 76: continue                                          # SymbolClass: which class each timeline has
        i = 2
        for _ in range(struct.unpack('<H', data[:2])[0]):
            end = data.index(b'\0', i + 2); timeline[data[i + 2:end].decode()] = struct.unpack('<H', data[i:i + 2])[0]; i = end + 1
    for _, block in tool.abc_blocks(body):
        abc = tool.ABC(block)
        for one, static in zip(abc.instances, abc.classes):
            full, name = abc.mn(one['name']).replace('::', '.'), abc.short(one['name'])
            if FLASH3.match(full): flash += 1; continue
            functions = []
            for t in one['traits'] + static['traits']:
                if t['kind'] not in (1, 2, 3, 5): continue               # a function, or one that gives or takes a value
                called, sets = abc.short(t['name']), {}
                if called.startswith('__setProp_'):                      # Flash wrote these: the settings of one part, each on a line
                    for line in tool.render(abc, abc.methods[t['method']]):
                        m = re.match(r'\s*\d+: (?:this\.)?(\w+)\.(\w+) = (.*);$', line, flags=re.S)
                        if m: sets.setdefault(m[1], []).append((m[2], ' '.join(m[3].split())))
                for part, given in sets.items():
                    number = timeline.get(full, 0)
                    settings[('sprite%d' % number if number else 'root', part)] = ', '.join('%s = %s' % (k, re.sub(r'^"(.*)"$', r"'\1'", x)) for k, x in given if x != '""' and (k, x) not in USUAL)
                if not sets: functions.append(called)
            begins = abc.methods[one['iinit']]['body']
            if begins is None: faces.append(name)
            elif not functions and abc.mn(one['sup']).startswith('flash.') and len(begins['code']) <= 6: bare.append(name)
            else: own.append('code: %s (%s)' % (name, ', '.join(dict.fromkeys(functions))))
    if faces: own.append('code: %d lists of functions that other classes have (%s)' % (len(faces), ', '.join(faces)))
    if bare: own.append('code: %d drawings and fonts with a name and no code (%s)' % (len(bare), ', '.join(bare)))
    if flash: own.append('code: %d class%s of the buttons and lists that come with Flash' % (flash, '' if flash == 1 else 'es'))
    return settings, own
USUAL = {('enabled', 'true'), ('visible', 'true'), ('emphasized', 'false')}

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
    settings3, classes3 = as3(swf)
    settings.update(settings3)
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
    return out + classes3

if __name__ == '__main__': print('\n'.join(starting_list(sys.argv[1])))
