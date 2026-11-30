import base64, json, os, sys, urllib.request, concurrent.futures
key = open(os.path.expanduser('~/.config/bt-marketing/openai_key')).read().strip()
OUT = os.path.dirname(os.path.abspath(__file__))
STYLE = ("Photograph of a completely empty {place} at night, seen from a high seat behind one end, wide angle, symmetrical. "
         "{detail} Bright floodlights with a soft haze, deep navy blue darkness above, rows of empty dark seats, "
         "moody cinematic light, dark overall so white text can sit on top. No people, no players, no text, no letters, "
         "no numbers, no logos, no advertising boards, no scoreboard graphics.")
JOBS = {
 'basketball': ("indoor basketball arena", "A polished hardwood court with plain painted lines, two hoops with glass backboards, the far hoop centred. Arena lights hang from a dark ceiling."),
 'hockey': ("indoor ice hockey arena", "A clean white ice rink with a red centre line, two blue lines, face-off circles and a goal net at each end, glass boards around it. Arena lights hang from a dark ceiling."),
 'baseball': ("open-air baseball park", "Seen from behind home plate: the dirt infield diamond with white bases, the pitcher's mound, mown green outfield grass and the outfield wall. Tall light towers."),
 'soccer': ("open-air soccer stadium", "A mown green grass pitch with white lines, the centre circle, penalty areas, and a white goal with a net at the near end and one at the far end. Tall floodlight towers."),
 'rugby': ("open-air rugby stadium", "A green grass rugby pitch with white lines and tall white H-shaped rugby goal posts at the near end and the far end. Tall floodlight towers."),
 'cricket': ("large oval cricket ground", "A wide oval of mown green grass with a pale rectangular cricket pitch strip in the middle, three wooden stumps at each end, and a white boundary rope. Tall floodlight towers around the stands."),
}
def run(name):
    place, detail = JOBS[name]
    body = json.dumps({'model': 'gpt-image-2', 'prompt': STYLE.format(place=place, detail=detail), 'size': '1536x1024', 'quality': 'medium', 'n': 1}).encode()
    req = urllib.request.Request('https://api.openai.com/v1/images/generations', data=body,
        headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=280) as r:
            d = json.load(r)
        open(os.path.join(OUT, name + '.png'), 'wb').write(base64.b64decode(d['data'][0]['b64_json']))
        return name, 'ok'
    except urllib.error.HTTPError as e:
        return name, 'HTTP %s %s' % (e.code, e.read()[:300].decode('utf8', 'replace'))
    except Exception as e:
        return name, 'ERR %s' % type(e).__name__
names = sys.argv[1:] or list(JOBS)
with concurrent.futures.ThreadPoolExecutor(6) as ex:
    for n, s in ex.map(run, names): print(n, s, flush=True)
