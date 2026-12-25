# Question bank audit: duplicates, repeated or empty options, short explanations, and answer-length bias.
# Run from the repo root: python3 tools/audit/questions.py
import re, json, sys, collections
args = [a for a in sys.argv[1:] if not a.startswith('--')]
STRICT = '--strict' in sys.argv  # CI: fail when any issue is found
s = open(args[0] if args else 'index.html').read()
rows = []
for m in re.finditer(r'^\[("(?:[^"\\]|\\.)*"(?:,"(?:[^"\\]|\\.)*"){5}),(\d)\],?$', s, re.M):
    try: a = json.loads('[' + m.group(1) + ']')
    except Exception: continue
    rows.append((a, int(m.group(2)), m.start()))
print('questions', len(rows))
issues = collections.defaultdict(list)
seen = {}
for a, d, pos in rows:
    q, c, w1, w2, w3, why = a
    key = re.sub(r'\W+', ' ', q.lower()).strip()
    if key in seen: issues['duplicate stem'].append(q)
    seen[key] = 1
    opts = [c, w1, w2, w3]
    if len(set(o.strip().lower() for o in opts)) < 4: issues['repeated option'].append(q)
    if not why or len(why) < 25: issues['short/missing explanation'].append(q)
    if any(o.strip() == '' for o in opts): issues['empty option'].append(q)
    L = [len(o) for o in opts]
    if L[0] > 1.6 * max(L[1:]) and L[0] > 25: issues['correct answer much longer than others'].append(q)
    if re.search(r'\b(all|none) of the above\b', ' '.join(opts), re.I): issues['all/none of the above (breaks with shuffling)'].append(q)
    if re.search(r'\b(always|never)\b', ' '.join(opts[1:]), re.I) and not re.search(r'\b(always|never)\b', c, re.I): issues['absolute words only in wrong answers (gives it away)'].append(q)
lens = sum(1 for a,_,_ in rows if len(a[1]) > max(len(x) for x in a[2:5]))
print('picking the strictly longest option is right %d of %d times (%.0f%%; chance is 25%%)' % (lens, len(rows), 100*lens/len(rows)))
for k, v in issues.items():
    print('\n##', k, len(v))
    for q in v[:8]: print(' -', q[:110])
json.dump({k: v for k, v in issues.items()}, open('question-audit.json', 'w'), indent=1)
if STRICT and issues:
    sys.exit(1)
