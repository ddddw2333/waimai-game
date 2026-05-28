var fs = require('fs');
var path = require('path');

var html = fs.readFileSync('game.html', 'utf8');
var baseDir = __dirname;

// 匹配所有 images/xxx 路径
var re = /['"]((images\/[^'"\s]+\.(png|jpg|jpeg)))['"]/gi;
var matches = [];
var m;
while ((m = re.exec(html)) !== null) {
  if (matches.indexOf(m[1]) === -1) matches.push(m[1]);
}

console.log('找到 ' + matches.length + ' 张图片，开始转换...');
var count = 0;
matches.forEach(function(imgPath) {
  var fullPath = path.join(baseDir, imgPath);
  if (fs.existsSync(fullPath)) {
    var buf = fs.readFileSync(fullPath);
    var ext = path.extname(imgPath).toLowerCase();
    var mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
    var b64 = 'data:' + mime + ';base64,' + buf.toString('base64');
    // 替换所有出现
    html = html.split("'" + imgPath + "'").join("'" + b64 + "'");
    html = html.split('"' + imgPath + '"').join('"' + b64 + '"');
    count++;
    console.log('  ' + count + ': ' + imgPath + ' (' + (buf.length/1024).toFixed(1) + 'KB)');
  } else {
    console.log('  ! 未找到: ' + fullPath);
  }
});

var outFile = '外卖车模拟_standalone.html';
fs.writeFileSync(outFile, html);
var sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
console.log('\n完成! 输出: ' + outFile + ' (' + sizeMB + 'MB)');
