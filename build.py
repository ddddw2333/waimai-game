import os, base64, json

base = os.path.dirname(os.path.abspath(__file__))
html_path = os.path.join(base, 'game.html')
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# 遍历 images/ 下所有图片
img_dir = os.path.join(base, 'images')
paths = []
for root, dirs, files in os.walk(img_dir):
    for fn in files:
        if fn.lower().endswith(('.png', '.jpg', '.jpeg')):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, base).replace(os.sep, '/')
            paths.append(rel)

print(f'找到 {len(paths)} 张图片')

# 构建逐行赋值（避免单次大JSON解析导致iOS崩溃）
lines = []
total = 0
for i, p in enumerate(paths):
    full = os.path.join(base, p)
    with open(full, 'rb') as f:
        data = f.read()
    ext = os.path.splitext(p)[1].lower()
    mime = 'image/jpeg' if ext in ('.jpg', '.jpeg') else 'image/png'
    b64 = base64.b64encode(data).decode()
    lines.append(f"EMBEDDED[{json.dumps(p)}]={json.dumps(f'data:{mime};base64,{b64}')};")
    total += len(data)
    print(f'  {i+1}: {p} ({len(data)/1024:.1f}KB)')

embed_block = '\n'.join(lines)
html = html.replace('var EMBEDDED = {}; // 构建时由 build.py 注入 base64 数据',
                     'var EMBEDDED = {};\n' + embed_block)

out = os.path.join(base, '外卖车模拟_standalone.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)

size_mb = os.path.getsize(out) / 1024 / 1024
print(f'完成! {len(paths)} 张图片, 总计 {total/1024:.0f}KB')
print(f'输出: 外卖车模拟_standalone.html ({size_mb:.1f}MB)')
