var fs = require('fs');
var path = require('path');

var html = fs.readFileSync('game.html', 'utf8');
var baseDir = __dirname;

// 遍历 images/ 下所有文件
function walk(dir, list) {
  var files = fs.readdirSync(dir);
  files.forEach(function(f) {
    var fp = path.join(dir, f);
    if (fs.statSync(fp).isDirectory()) { walk(fp, list); }
    else if (/\.(png|jpg|jpeg)$/i.test(f)) { list.push(fp); }
  });
  return list;
}

var allFiles = walk(path.join(baseDir, 'images'), []);
// 转成相对路径 (images/xxx.png)
var paths = allFiles.map(function(f) { return path.relative(baseDir, f).replace(/\/g, '/'); });

console.log('找到 ' + paths.length + ' 张图片\n');

var embedded = {};
var count = 0, totalKB = 0;
paths.forEach(function(imgPath) {
  var buf = fs.readFileSync(path.join(baseDir, imgPath));
  var ext = path.extname(imgPath).toLowerCase();
  var mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
  embedded[imgPath] = 'data:' + mime + ';base64,' + buf.toString('base64');
  count++; totalKB += buf.length;
  console.log('  ' + count + ': ' + imgPath + ' (' + (buf.length/1024).toFixed(1) + 'KB)');
});

var embedJson = JSON.stringify(embedded);
html = html.replace('var EMBEDDED = {};', 'var EMBEDDED = ' + embedJson + ';');

var outFile = '外卖车模拟_standalone.html';
fs.writeFileSync(outFile, html);
var sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
console.log('\n完成! ' + count + ' 张图片, 总计 ' + (totalKB/1024).toFixed(0) + 'KB');
console.log('输出: ' + outFile + ' (' + sizeMB + 'MB)');
