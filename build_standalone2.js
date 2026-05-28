var fs = require('fs');
var path = require('path');

var html = fs.readFileSync('game.html', 'utf8');
var baseDir = __dirname;

// 1. 静态路径
var re = /['"]((images\/[^'"\s]+\.(png|jpg|jpeg)))['"]/gi;
var paths = [];
var m;
while ((m = re.exec(html)) !== null) {
  if (paths.indexOf(m[1]) === -1) paths.push(m[1]);
}

// 2. 动态路径: maps/{scity,mcity,bcity}/
var cities = ['scity','mcity','bcity'];
var mapFiles = ['sky.png','buildings_left.png','buildings_right.png','road.png','cover.png'];
cities.forEach(function(c) { mapFiles.forEach(function(f) { paths.push('images/maps/'+c+'/'+f); }); });

// 3. 动态路径: ride/
var chars = ['balanced','athlete','mechanic','veteran','courier'];
chars.forEach(function(c) { for(var i=0;i<2;i++) paths.push('images/ride/'+c+'_'+i+'.png'); });

// 4. 动态路径: intro/
for(var i=0;i<5;i++) paths.push('images/intro/intro_'+i+'.png');

// 去重
paths = paths.filter(function(v,i,s){return s.indexOf(v)===i;});

console.log('共 ' + paths.length + ' 个路径，开始转换...\n');
var count = 0, totalKB = 0;
paths.forEach(function(imgPath) {
  var fullPath = path.join(baseDir, imgPath);
  if (fs.existsSync(fullPath)) {
    var buf = fs.readFileSync(fullPath);
    var ext = path.extname(imgPath).toLowerCase();
    var mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
    var b64 = 'data:' + mime + ';base64,' + buf.toString('base64');
    html = html.split("'" + imgPath + "'").join("'" + b64 + "'");
    html = html.split('"' + imgPath + '"').join('"' + b64 + '"');
    count++; totalKB += buf.length;
    console.log('  ' + count + ': ' + imgPath + ' (' + (buf.length/1024).toFixed(1) + 'KB)');
  } else {
    console.log('  ! 未找到: ' + imgPath);
  }
});

var outFile = '外卖车模拟_standalone.html';
fs.writeFileSync(outFile, html);
var sizeMB = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
console.log('\n完成! ' + count + ' 张图片, 总计 ' + (totalKB/1024).toFixed(0) + 'KB');
console.log('输出: ' + outFile + ' (' + sizeMB + 'MB)');
